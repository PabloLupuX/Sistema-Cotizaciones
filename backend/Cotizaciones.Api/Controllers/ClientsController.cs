using Microsoft.AspNetCore.Mvc;
using Cotizaciones.Api.Data;
using Cotizaciones.Api.Models;
using Cotizaciones.Api.DTOs;

namespace Cotizaciones.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ClientsController : ControllerBase
    {
        private readonly AppDbContext _context;

        public ClientsController(AppDbContext context)
        {
            _context = context;
        }

        [HttpPost]
        public async Task<IActionResult> Create(CreateClientDto dto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var client = new Client
            {
                DocumentType = dto.DocumentType,
                DocumentNumber = dto.DocumentNumber,
                Name = dto.Name,
                Phone = dto.Phone,
                Email = dto.Email,
                Address = dto.Address
            };

            _context.Clients.Add(client);
            await _context.SaveChangesAsync();

            return Ok(client);
        }
    }
}