using Cotizaciones.Api.Data;
using Cotizaciones.Api.DTOs.Clients;
using Cotizaciones.Api.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Cotizaciones.Api.Controllers
{
    [ApiController]
    [Route("api/clients")]
    [Authorize]
    public class ClientsController : ControllerBase
    {
        private readonly AppDbContext _context;

        public ClientsController(AppDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        [Authorize(Policy = "view_client")]
        public async Task<IActionResult> GetClients(
            [FromQuery] string? search,
            [FromQuery] string? clientType,
            [FromQuery] int page = 1,
            [FromQuery] int perPage = 10
        )
        {
            if (page <= 0) page = 1;
            if (perPage <= 0) perPage = 10;

            var query = _context.Clients.AsQueryable();

            if (!string.IsNullOrWhiteSpace(clientType))
            {
                clientType = clientType.Trim().ToUpper();
                query = query.Where(c => c.ClientType == clientType);
            }

            if (!string.IsNullOrWhiteSpace(search))
            {
                search = search.Trim().ToLower();

                query = query.Where(c =>
                    c.DocumentNumber.ToLower().Contains(search) ||
                    c.DocumentType.ToLower().Contains(search) ||
                    (c.FirstName != null && c.FirstName.ToLower().Contains(search)) ||
                    (c.LastName != null && c.LastName.ToLower().Contains(search)) ||
                    (c.BusinessName != null && c.BusinessName.ToLower().Contains(search)) ||
                    (c.TradeName != null && c.TradeName.ToLower().Contains(search)) ||
                    (c.Phone != null && c.Phone.ToLower().Contains(search)) ||
                    (c.Email != null && c.Email.ToLower().Contains(search))
                );
            }

            var total = await query.CountAsync();

            var clients = await query
                .OrderByDescending(c => c.Id)
                .Skip((page - 1) * perPage)
                .Take(perPage)
                .Select(c => new ClientResponseDto
                {
                    Id = c.Id,
                    ClientType = c.ClientType,
                    DocumentType = c.DocumentType,
                    DocumentNumber = c.DocumentNumber,
                    FirstName = c.FirstName,
                    LastName = c.LastName,
                    BusinessName = c.BusinessName,
                    TradeName = c.TradeName,
                    Phone = c.Phone,
                    Email = c.Email,
                    Address = c.Address,
                    CreatedAt = c.CreatedAt,
                    FullName = c.ClientType == "PERSON"
                        ? ((c.FirstName ?? "") + " " + (c.LastName ?? "")).Trim()
                        : c.BusinessName ?? ""
                })
                .ToListAsync();

            return Ok(new
            {
                data = clients,
                total,
                page,
                perPage,
                totalPages = (int)Math.Ceiling(total / (double)perPage)
            });
        }

        [HttpGet("{id}")]
        [Authorize(Policy = "view_client")]
        public async Task<IActionResult> GetClient(int id)
        {
            var client = await _context.Clients.FindAsync(id);

            if (client == null)
                return NotFound(new { message = "Cliente no encontrado." });

            return Ok(ToResponse(client));
        }

        [HttpPost]
        [Authorize(Policy = "create_client")]
        public async Task<IActionResult> CreateClient(CreateClientDto dto)
        {
            CleanDto(dto);

            var validation = ValidateClient(
                dto.ClientType,
                dto.DocumentType,
                dto.DocumentNumber,
                dto.FirstName,
                dto.LastName,
                dto.BusinessName
            );

            if (validation != null)
                return BadRequest(new { message = validation });

            var exists = await _context.Clients.AnyAsync(c =>
                c.DocumentType == dto.DocumentType &&
                c.DocumentNumber == dto.DocumentNumber
            );

            if (exists)
                return BadRequest(new { message = "Ya existe un cliente con este tipo y número de documento." });

            var client = new Client
            {
                ClientType = dto.ClientType,
                DocumentType = dto.DocumentType,
                DocumentNumber = dto.DocumentNumber,

                FirstName = dto.ClientType == "PERSON" ? dto.FirstName : null,
                LastName = dto.ClientType == "PERSON" ? dto.LastName : null,

                BusinessName = dto.ClientType == "COMPANY" ? dto.BusinessName : null,
                TradeName = dto.ClientType == "COMPANY" ? dto.TradeName : null,

                Phone = string.IsNullOrWhiteSpace(dto.Phone) ? null : dto.Phone,
                Email = string.IsNullOrWhiteSpace(dto.Email) ? null : dto.Email,
                Address = string.IsNullOrWhiteSpace(dto.Address) ? null : dto.Address,
                CreatedAt = DateTime.UtcNow
            };

            try
            {
                _context.Clients.Add(client);
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateException)
            {
                return BadRequest(new { message = "No se pudo registrar el cliente. Verifica que el documento no esté duplicado." });
            }

            return Ok(new
            {
                message = "Cliente registrado correctamente.",
                data = ToResponse(client)
            });
        }

        [HttpPut("{id}")]
        [Authorize(Policy = "edit_client")]
        public async Task<IActionResult> UpdateClient(int id, UpdateClientDto dto)
        {
            var client = await _context.Clients.FindAsync(id);

            if (client == null)
                return NotFound(new { message = "Cliente no encontrado." });

            CleanDto(dto);

            var validation = ValidateClient(
                dto.ClientType,
                dto.DocumentType,
                dto.DocumentNumber,
                dto.FirstName,
                dto.LastName,
                dto.BusinessName
            );

            if (validation != null)
                return BadRequest(new { message = validation });

            var exists = await _context.Clients.AnyAsync(c =>
                c.DocumentType == dto.DocumentType &&
                c.DocumentNumber == dto.DocumentNumber &&
                c.Id != id
            );

            if (exists)
                return BadRequest(new { message = "Ya existe otro cliente con este tipo y número de documento." });

            client.ClientType = dto.ClientType;
            client.DocumentType = dto.DocumentType;
            client.DocumentNumber = dto.DocumentNumber;

            client.FirstName = dto.ClientType == "PERSON" ? dto.FirstName : null;
            client.LastName = dto.ClientType == "PERSON" ? dto.LastName : null;

            client.BusinessName = dto.ClientType == "COMPANY" ? dto.BusinessName : null;
            client.TradeName = dto.ClientType == "COMPANY" ? dto.TradeName : null;

            client.Phone = string.IsNullOrWhiteSpace(dto.Phone) ? null : dto.Phone;
            client.Email = string.IsNullOrWhiteSpace(dto.Email) ? null : dto.Email;
            client.Address = string.IsNullOrWhiteSpace(dto.Address) ? null : dto.Address;

            try
            {
                await _context.SaveChangesAsync();
            }
            catch (DbUpdateException)
            {
                return BadRequest(new { message = "No se pudo actualizar el cliente. Verifica que el documento no esté duplicado." });
            }

            return Ok(new
            {
                message = "Cliente actualizado correctamente.",
                data = ToResponse(client)
            });
        }

        [HttpDelete("{id}")]
        [Authorize(Policy = "delete_client")]

        public async Task<IActionResult> DeleteClient(int id)
        {
            var client = await _context.Clients.FindAsync(id);

            if (client == null)
                return NotFound(new { message = "Cliente no encontrado." });

            _context.Clients.Remove(client);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Cliente eliminado correctamente." });
        }

        private static void CleanDto(CreateClientDto dto)
        {
            dto.ClientType = dto.ClientType.Trim().ToUpper();
            dto.DocumentType = dto.DocumentType.Trim().ToUpper();
            dto.DocumentNumber = dto.DocumentNumber.Trim();

            dto.FirstName = dto.FirstName?.Trim();
            dto.LastName = dto.LastName?.Trim();
            dto.BusinessName = dto.BusinessName?.Trim();
            dto.TradeName = dto.TradeName?.Trim();
            dto.Phone = dto.Phone?.Trim();
            dto.Email = dto.Email?.Trim();
            dto.Address = dto.Address?.Trim();
        }

        private static void CleanDto(UpdateClientDto dto)
        {
            dto.ClientType = dto.ClientType.Trim().ToUpper();
            dto.DocumentType = dto.DocumentType.Trim().ToUpper();
            dto.DocumentNumber = dto.DocumentNumber.Trim();

            dto.FirstName = dto.FirstName?.Trim();
            dto.LastName = dto.LastName?.Trim();
            dto.BusinessName = dto.BusinessName?.Trim();
            dto.TradeName = dto.TradeName?.Trim();
            dto.Phone = dto.Phone?.Trim();
            dto.Email = dto.Email?.Trim();
            dto.Address = dto.Address?.Trim();
        }

        private static string? ValidateClient(
            string clientType,
            string documentType,
            string documentNumber,
            string? firstName,
            string? lastName,
            string? businessName
        )
        {
            if (clientType != "PERSON" && clientType != "COMPANY")
                return "El tipo de cliente debe ser PERSON o COMPANY.";

            if (string.IsNullOrWhiteSpace(documentNumber))
                return "El número de documento es obligatorio.";

            if (clientType == "PERSON")
            {
                if (documentType != "DNI" && documentType != "CE")
                    return "Para personas, el tipo de documento debe ser DNI o CE.";

                if (documentType == "DNI" && documentNumber.Length != 8)
                    return "El DNI debe tener 8 dígitos.";

                if (string.IsNullOrWhiteSpace(firstName))
                    return "El nombre es obligatorio para personas.";

                if (string.IsNullOrWhiteSpace(lastName))
                    return "El apellido es obligatorio para personas.";
            }

            if (clientType == "COMPANY")
            {
                if (documentType != "RUC")
                    return "Para empresas, el tipo de documento debe ser RUC.";

                if (documentNumber.Length != 11)
                    return "El RUC debe tener 11 dígitos.";

                if (string.IsNullOrWhiteSpace(businessName))
                    return "La razón social es obligatoria para empresas.";
            }

            return null;
        }

        private static ClientResponseDto ToResponse(Client client)
        {
            return new ClientResponseDto
            {
                Id = client.Id,
                ClientType = client.ClientType,
                DocumentType = client.DocumentType,
                DocumentNumber = client.DocumentNumber,
                FirstName = client.FirstName,
                LastName = client.LastName,
                BusinessName = client.BusinessName,
                TradeName = client.TradeName,
                Phone = client.Phone,
                Email = client.Email,
                Address = client.Address,
                CreatedAt = client.CreatedAt,
                FullName = client.FullName
            };
        }
    }
}