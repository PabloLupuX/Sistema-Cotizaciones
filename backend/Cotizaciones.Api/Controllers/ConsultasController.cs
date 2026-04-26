using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Text.Json;

namespace Cotizaciones.Api.Controllers
{
    [ApiController]
    [Route("api/consultas")]
    [Authorize]
    public class ConsultasController : ControllerBase
    {
        private readonly HttpClient _httpClient;
        private readonly IConfiguration _configuration;

        public ConsultasController(HttpClient httpClient, IConfiguration configuration)
        {
            _httpClient = httpClient;
            _configuration = configuration;
        }

        private async Task<JsonElement?> ConsultarApi(string endpoint)
        {
            var urlBase = _configuration["AqpFact:Url"];
            var token = _configuration["AqpFact:Token"];

            try
            {
                var request = new HttpRequestMessage(
                    HttpMethod.Get,
                    $"{urlBase}/{endpoint}"
                );

                request.Headers.Add("Authorization", $"Bearer {token}");
                request.Headers.Add("Referer", "https://apis.net.pe/consulta-dni-api");

                var response = await _httpClient.SendAsync(request);

                if (!response.IsSuccessStatusCode)
                    return null;

                var json = await response.Content.ReadAsStringAsync();
                var document = JsonDocument.Parse(json);

                return document.RootElement.Clone();
            }
            catch
            {
                return null;
            }
        }

        [HttpGet("dni/{dni}")]
        public async Task<IActionResult> ConsultarDni(string dni)
        {
            if (string.IsNullOrWhiteSpace(dni) || !System.Text.RegularExpressions.Regex.IsMatch(dni, @"^\d{8}$"))
            {
                return BadRequest(new
                {
                    success = false,
                    message = "Debe proporcionar un DNI válido de 8 dígitos",
                    data = (object?)null
                });
            }

            var persona = await ConsultarApi($"dni/{dni}");

            if (persona == null ||
                !persona.Value.TryGetProperty("success", out var successProp) ||
                !successProp.GetBoolean() ||
                !persona.Value.TryGetProperty("data", out var data))
            {
                return NotFound(new
                {
                    success = false,
                    message = "No se encontraron datos para el DNI",
                    data = (object?)null
                });
            }

            string? fechaNacimiento = null;

            if (data.TryGetProperty("fecha_nacimiento", out var fechaProp))
            {
                var fechaTexto = fechaProp.GetString();

                if (!string.IsNullOrWhiteSpace(fechaTexto))
                {
                    if (DateTime.TryParse(fechaTexto, out var fecha))
                    {
                        fechaNacimiento = fecha.ToString("yyyy-MM-dd");
                    }
                    else if (DateTime.TryParseExact(
                        fechaTexto,
                        "dd/MM/yyyy",
                        null,
                        System.Globalization.DateTimeStyles.None,
                        out var fechaExacta))
                    {
                        fechaNacimiento = fechaExacta.ToString("yyyy-MM-dd");
                    }
                }
            }

            string GetString(JsonElement element, string property)
            {
                return element.TryGetProperty(property, out var value)
                    ? value.GetString() ?? ""
                    : "";
            }

            var apellidoPaterno = GetString(data, "apellido_paterno");
            var apellidoMaterno = GetString(data, "apellido_materno");

            return Ok(new
            {
                success = true,
                message = persona.Value.TryGetProperty("message", out var messageProp)
                    ? messageProp.GetString() ?? "Consulta exitosa"
                    : "Consulta exitosa",
                data = new
                {
                    nombre_completo = GetString(data, "nombre_completo"),
                    nombres = GetString(data, "nombres"),
                    apellidos = $"{apellidoPaterno} {apellidoMaterno}".Trim(),
                    fecha_nacimiento = fechaNacimiento
                }
            });
        }

        [HttpGet("ruc/{ruc}")]
        public async Task<IActionResult> ConsultarRuc(string ruc)
        {
            if (string.IsNullOrWhiteSpace(ruc) || !System.Text.RegularExpressions.Regex.IsMatch(ruc, @"^\d{11}$"))
            {
                return BadRequest(new
                {
                    success = false,
                    message = "Debe proporcionar un RUC válido de 11 dígitos",
                    data = (object?)null
                });
            }

            var empresa = await ConsultarApi($"ruc/{ruc}");

            if (empresa == null ||
                !empresa.Value.TryGetProperty("success", out var successProp) ||
                !successProp.GetBoolean() ||
                !empresa.Value.TryGetProperty("data", out var data))
            {
                return NotFound(new
                {
                    success = false,
                    message = "No se encontraron datos para el RUC",
                    data = (object?)null
                });
            }

            string GetString(JsonElement element, string property)
            {
                return element.TryGetProperty(property, out var value)
                    ? value.GetString() ?? ""
                    : "";
            }

            return Ok(new
            {
                success = true,
                message = empresa.Value.TryGetProperty("message", out var messageProp)
                    ? messageProp.GetString() ?? "Consulta exitosa"
                    : "Consulta exitosa",
                data = new
                {
                    ruc = GetString(data, "ruc"),
                    nombre_o_razon_social = GetString(data, "nombre_o_razon_social"),
                    estado = GetString(data, "estado"),
                    condicion = GetString(data, "condicion"),
                    direccion = GetString(data, "direccion"),
                    direccion_completa = GetString(data, "direccion_completa"),
                    departamento = GetString(data, "departamento"),
                    provincia = GetString(data, "provincia"),
                    distrito = GetString(data, "distrito"),
                    ubigeo_sunat = GetString(data, "ubigeo_sunat"),
                    trade_name = GetString(data, "trade_name"),
                    es_agente_de_retencion = GetString(data, "es_agente_de_retencion"),
                    es_buen_contribuyente = GetString(data, "es_buen_contribuyente"),
                    state = GetString(data, "state")
                }
            });
        }
    }
}