using Cotizaciones.Api.DTOs.Clients;
using Cotizaciones.Api.Services.Clients;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Cotizaciones.Api.Controllers
{
    [ApiController]
    [Route("api/clients")]
    [Authorize]
    public class ClientsController : ControllerBase
    {
        private readonly IClientService _clientService;

        public ClientsController(IClientService clientService)
        {
            _clientService = clientService;
        }

        [HttpGet]
        [Authorize(Policy = "view_client")]
        public async Task<IActionResult> GetClients([FromQuery] ClientQueryDto query)
        {
            var result = await _clientService.GetClientsAsync(query);
            return Ok(result);
        }

        [HttpGet("{id}")]
        [Authorize(Policy = "view_client")]
        public async Task<IActionResult> GetClient(int id)
        {
            var result = await _clientService.GetClientByIdAsync(id);

            if (!result.Success)
                return NotFound(new { message = result.Message });

            return Ok(result.Data);
        }

        [HttpPost]
        [Authorize(Policy = "create_client")]
        public async Task<IActionResult> CreateClient(CreateClientDto dto)
        {
            var result = await _clientService.CreateClientAsync(dto);

            if (!result.Success)
                return BadRequest(new { message = result.Message });

            return Ok(new
            {
                message = result.Message,
                data = result.Data
            });
        }

        [HttpPut("{id}")]
        [Authorize(Policy = "edit_client")]
        public async Task<IActionResult> UpdateClient(int id, UpdateClientDto dto)
        {
            var result = await _clientService.UpdateClientAsync(id, dto);

            if (!result.Success)
                return BadRequest(new { message = result.Message });

            return Ok(new
            {
                message = result.Message,
                data = result.Data
            });
        }

        [HttpDelete("{id}")]
        [Authorize(Policy = "delete_client")]
        public async Task<IActionResult> DeleteClient(int id)
        {
            var result = await _clientService.DeleteClientAsync(id);

            if (!result.Success)
                return NotFound(new { message = result.Message });

            return Ok(new { message = result.Message });
        }
    }
}