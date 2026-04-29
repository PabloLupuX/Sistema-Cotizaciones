using Cotizaciones.Api.Services.Consultas;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Cotizaciones.Api.Controllers
{
    [ApiController]
    [Route("api/consultas")]
    [Authorize]
    public class ConsultasController : ControllerBase
    {
        private readonly IConsultaDocumentoService _consultaDocumentoService;

        public ConsultasController(IConsultaDocumentoService consultaDocumentoService)
        {
            _consultaDocumentoService = consultaDocumentoService;
        }

        [HttpGet("dni/{dni}")]
        public async Task<IActionResult> ConsultarDni(string dni)
        {
            var result = await _consultaDocumentoService.ConsultarDniAsync(dni);

            if (!result.Success)
                return BadRequest(new
                {
                    success = false,
                    message = result.Message,
                    data = (object?)null
                });

            return Ok(new
            {
                success = true,
                message = result.Message,
                data = result.Data
            });
        }

        [HttpGet("ruc/{ruc}")]
        public async Task<IActionResult> ConsultarRuc(string ruc)
        {
            var result = await _consultaDocumentoService.ConsultarRucAsync(ruc);

            if (!result.Success)
                return BadRequest(new
                {
                    success = false,
                    message = result.Message,
                    data = (object?)null
                });

            return Ok(new
            {
                success = true,
                message = result.Message,
                data = result.Data
            });
        }
    }
}