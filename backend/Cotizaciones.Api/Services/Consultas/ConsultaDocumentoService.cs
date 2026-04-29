using Cotizaciones.Api.Common;
using System.Globalization;
using System.Text.Json;
using System.Text.RegularExpressions;

namespace Cotizaciones.Api.Services.Consultas
{
    public class ConsultaDocumentoService : IConsultaDocumentoService
    {
        private readonly HttpClient _httpClient;
        private readonly IConfiguration _configuration;

        public ConsultaDocumentoService(HttpClient httpClient, IConfiguration configuration)
        {
            _httpClient = httpClient;
            _configuration = configuration;
        }

        public async Task<ServiceResult<object>> ConsultarDniAsync(string dni)
        {
            if (string.IsNullOrWhiteSpace(dni) || !Regex.IsMatch(dni, @"^\d{8}$"))
                return ServiceResult<object>.Fail("Debe proporcionar un DNI válido de 8 dígitos");

            var persona = await ConsultarApiAsync($"dni/{dni}");

            if (persona == null ||
                !persona.Value.TryGetProperty("success", out var successProp) ||
                !successProp.GetBoolean() ||
                !persona.Value.TryGetProperty("data", out var data))
            {
                return ServiceResult<object>.Fail("No se encontraron datos para el DNI");
            }

            var apellidoPaterno = GetString(data, "apellido_paterno");
            var apellidoMaterno = GetString(data, "apellido_materno");

            var result = new
            {
                nombre_completo = GetString(data, "nombre_completo"),
                nombres = GetString(data, "nombres"),
                apellidos = $"{apellidoPaterno} {apellidoMaterno}".Trim(),
                fecha_nacimiento = FormatFechaNacimiento(data)
            };

            return ServiceResult<object>.Ok(result, GetMessage(persona.Value));
        }

        public async Task<ServiceResult<object>> ConsultarRucAsync(string ruc)
        {
            if (string.IsNullOrWhiteSpace(ruc) || !Regex.IsMatch(ruc, @"^\d{11}$"))
                return ServiceResult<object>.Fail("Debe proporcionar un RUC válido de 11 dígitos");

            var empresa = await ConsultarApiAsync($"ruc/{ruc}");

            if (empresa == null ||
                !empresa.Value.TryGetProperty("success", out var successProp) ||
                !successProp.GetBoolean() ||
                !empresa.Value.TryGetProperty("data", out var data))
            {
                return ServiceResult<object>.Fail("No se encontraron datos para el RUC");
            }

            var result = new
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
            };

            return ServiceResult<object>.Ok(result, GetMessage(empresa.Value));
        }

        private async Task<JsonElement?> ConsultarApiAsync(string endpoint)
        {
            var urlBase = _configuration["AqpFact:Url"];
            var token = _configuration["AqpFact:Token"];

            if (string.IsNullOrWhiteSpace(urlBase) || string.IsNullOrWhiteSpace(token))
                return null;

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
                using var document = JsonDocument.Parse(json);

                return document.RootElement.Clone();
            }
            catch
            {
                return null;
            }
        }

        private static string GetString(JsonElement element, string property)
        {
            return element.TryGetProperty(property, out var value)
                ? value.GetString() ?? ""
                : "";
        }

        private static string GetMessage(JsonElement element)
        {
            return element.TryGetProperty("message", out var messageProp)
                ? messageProp.GetString() ?? "Consulta exitosa"
                : "Consulta exitosa";
        }

        private static string? FormatFechaNacimiento(JsonElement data)
        {
            if (!data.TryGetProperty("fecha_nacimiento", out var fechaProp))
                return null;

            var fechaTexto = fechaProp.GetString();

            if (string.IsNullOrWhiteSpace(fechaTexto))
                return null;

            if (DateTime.TryParse(fechaTexto, out var fecha))
                return fecha.ToString("yyyy-MM-dd");

            if (DateTime.TryParseExact(
                fechaTexto,
                "dd/MM/yyyy",
                null,
                DateTimeStyles.None,
                out var fechaExacta))
            {
                return fechaExacta.ToString("yyyy-MM-dd");
            }

            return null;
        }
    }
}