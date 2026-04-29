using Cotizaciones.Api.Common;
using Cotizaciones.Api.Data;
using Cotizaciones.Api.DTOs.Clients;
using Cotizaciones.Api.Mappers;
using Cotizaciones.Api.Models;
using Cotizaciones.Api.Validators.Clients;
using Microsoft.EntityFrameworkCore;

namespace Cotizaciones.Api.Services.Clients
{
    public class ClientService : IClientService
    {
        private readonly AppDbContext _context;

        public ClientService(AppDbContext context)
        {
            _context = context;
        }

        public async Task<PagedResult<ClientResponseDto>> GetClientsAsync(ClientQueryDto request)
        {
            if (request.Page <= 0) request.Page = 1;
            if (request.PerPage <= 0) request.PerPage = 10;

            var query = _context.Clients.AsQueryable();

            if (!string.IsNullOrWhiteSpace(request.ClientType))
            {
                var clientType = request.ClientType.Trim().ToUpper();
                query = query.Where(c => c.ClientType == clientType);
            }

            if (!string.IsNullOrWhiteSpace(request.Search))
            {
                var search = request.Search.Trim().ToLower();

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
                .Skip((request.Page - 1) * request.PerPage)
                .Take(request.PerPage)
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

            return new PagedResult<ClientResponseDto>
            {
                Data = clients,
                Total = total,
                Page = request.Page,
                PerPage = request.PerPage,
                TotalPages = (int)Math.Ceiling(total / (double)request.PerPage)
            };
        }

        public async Task<ServiceResult<ClientResponseDto>> GetClientByIdAsync(int id)
        {
            var client = await _context.Clients.FindAsync(id);

            if (client == null)
                return ServiceResult<ClientResponseDto>.Fail("Cliente no encontrado.");

            return ServiceResult<ClientResponseDto>.Ok(ClientMapper.ToResponse(client));
        }

        public async Task<ServiceResult<ClientResponseDto>> CreateClientAsync(CreateClientDto dto)
        {
            ClientValidator.Clean(dto);

            var validation = ClientValidator.Validate(
                dto.ClientType,
                dto.DocumentType,
                dto.DocumentNumber,
                dto.FirstName,
                dto.LastName,
                dto.BusinessName
            );

            if (validation != null)
                return ServiceResult<ClientResponseDto>.Fail(validation);

            var exists = await _context.Clients.AnyAsync(c =>
                c.DocumentType == dto.DocumentType &&
                c.DocumentNumber == dto.DocumentNumber
            );

            if (exists)
                return ServiceResult<ClientResponseDto>.Fail("Ya existe un cliente con este tipo y número de documento.");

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
                return ServiceResult<ClientResponseDto>.Fail("No se pudo registrar el cliente. Verifica que el documento no esté duplicado.");
            }

            return ServiceResult<ClientResponseDto>.Ok(
                ClientMapper.ToResponse(client),
                "Cliente registrado correctamente."
            );
        }

        public async Task<ServiceResult<ClientResponseDto>> UpdateClientAsync(int id, UpdateClientDto dto)
        {
            var client = await _context.Clients.FindAsync(id);

            if (client == null)
                return ServiceResult<ClientResponseDto>.Fail("Cliente no encontrado.");

            ClientValidator.Clean(dto);

            var validation = ClientValidator.Validate(
                dto.ClientType,
                dto.DocumentType,
                dto.DocumentNumber,
                dto.FirstName,
                dto.LastName,
                dto.BusinessName
            );

            if (validation != null)
                return ServiceResult<ClientResponseDto>.Fail(validation);

            var exists = await _context.Clients.AnyAsync(c =>
                c.DocumentType == dto.DocumentType &&
                c.DocumentNumber == dto.DocumentNumber &&
                c.Id != id
            );

            if (exists)
                return ServiceResult<ClientResponseDto>.Fail("Ya existe otro cliente con este tipo y número de documento.");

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
                return ServiceResult<ClientResponseDto>.Fail("No se pudo actualizar el cliente. Verifica que el documento no esté duplicado.");
            }

            return ServiceResult<ClientResponseDto>.Ok(
                ClientMapper.ToResponse(client),
                "Cliente actualizado correctamente."
            );
        }

        public async Task<ServiceResult<bool>> DeleteClientAsync(int id)
        {
            var client = await _context.Clients.FindAsync(id);

            if (client == null)
                return ServiceResult<bool>.Fail("Cliente no encontrado.");

            _context.Clients.Remove(client);
            await _context.SaveChangesAsync();

            return ServiceResult<bool>.Ok(true, "Cliente eliminado correctamente.");
        }
    }
}