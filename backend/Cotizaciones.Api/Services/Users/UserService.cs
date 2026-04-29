using Cotizaciones.Api.Common;
using Cotizaciones.Api.Data;
using Cotizaciones.Api.DTOs.Users;
using Cotizaciones.Api.Hubs;
using Cotizaciones.Api.Models;
using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;

namespace Cotizaciones.Api.Services.Users
{
    public class UserService : IUserService
    {
        private readonly AppDbContext _context;
        private readonly PasswordService _passwordService;
        private readonly IHubContext<UserPresenceHub> _hubContext;
        private readonly ILogger<UserService> _logger;

        public UserService(
            AppDbContext context,
            PasswordService passwordService,
            IHubContext<UserPresenceHub> hubContext,
            ILogger<UserService> logger)
        {
            _context = context;
            _passwordService = passwordService;
            _hubContext = hubContext;
            _logger = logger;
        }

        public async Task<object> GetUsersAsync(UserQueryDto request)
        {
            _logger.LogInformation(
                "Listando usuarios. Search: {Search}, RoleId: {RoleId}, DocumentType: {DocumentType}, Page: {Page}, PerPage: {PerPage}",
                request.Search,
                request.RoleId,
                request.DocumentType,
                request.Page,
                request.PerPage
            );

            if (request.Page <= 0) request.Page = 1;
            if (request.PerPage <= 0) request.PerPage = 10;
            if (request.PerPage > 100) request.PerPage = 100;

            var query = _context.Users
                .Include(u => u.Role)
                .AsQueryable();

            if (!string.IsNullOrWhiteSpace(request.Search))
            {
                var search = request.Search.Trim().ToLower();

                query = query.Where(u =>
                    u.Username.ToLower().Contains(search) ||
                    u.Name.ToLower().Contains(search) ||
                    u.Email.ToLower().Contains(search) ||
                    u.DocumentNumber.ToLower().Contains(search)
                );
            }

            if (request.RoleId.HasValue)
                query = query.Where(u => u.RoleId == request.RoleId.Value);

            if (!string.IsNullOrWhiteSpace(request.DocumentType))
                query = query.Where(u => u.DocumentType == request.DocumentType.Trim());

            query = request.SortBy?.ToLower() switch
            {
                "name" => request.SortDirection == "asc"
                    ? query.OrderBy(u => u.Name)
                    : query.OrderByDescending(u => u.Name),

                "email" => request.SortDirection == "asc"
                    ? query.OrderBy(u => u.Email)
                    : query.OrderByDescending(u => u.Email),

                "username" => request.SortDirection == "asc"
                    ? query.OrderBy(u => u.Username)
                    : query.OrderByDescending(u => u.Username),

                "role" => request.SortDirection == "asc"
                    ? query.OrderBy(u => u.Role.Name)
                    : query.OrderByDescending(u => u.Role.Name),

                _ => request.SortDirection == "asc"
                    ? query.OrderBy(u => u.Id)
                    : query.OrderByDescending(u => u.Id)
            };

            var total = await query.CountAsync();

            var users = await query
                .Skip((request.Page - 1) * request.PerPage)
                .Take(request.PerPage)
                .Select(u => new UserResponseDto
                {
                    Id = u.Id,
                    Username = u.Username,
                    Name = u.Name,
                    Email = u.Email,
                    BirthDate = u.BirthDate,
                    DocumentType = u.DocumentType,
                    DocumentNumber = u.DocumentNumber,
                    RoleId = u.RoleId,
                    RoleName = u.Role.Name,
                    IsActive = u.IsActive,
                    IsOnline = UserPresenceHub.IsUserOnline(u.Id)
                })
                .ToListAsync();

            return new
            {
                data = users,
                pagination = new
                {
                    total,
                    page = request.Page,
                    perPage = request.PerPage,
                    totalPages = (int)Math.Ceiling(total / (double)request.PerPage)
                }
            };
        }

        public async Task<ServiceResult<UserResponseDto>> GetUserByIdAsync(int id)
        {
            var user = await _context.Users
                .Include(u => u.Role)
                .Where(u => u.Id == id)
                .Select(u => new UserResponseDto
                {
                    Id = u.Id,
                    Username = u.Username,
                    Name = u.Name,
                    Email = u.Email,
                    BirthDate = u.BirthDate,
                    DocumentType = u.DocumentType,
                    DocumentNumber = u.DocumentNumber,
                    RoleId = u.RoleId,
                    RoleName = u.Role.Name,
                    IsActive = u.IsActive,
                    IsOnline = UserPresenceHub.IsUserOnline(u.Id)
                })
                .FirstOrDefaultAsync();

            if (user == null)
                return ServiceResult<UserResponseDto>.Fail("Usuario no encontrado.");

            return ServiceResult<UserResponseDto>.Ok(user);
        }

        public async Task<ServiceResult<object>> CreateUserAsync(CreateUserDto dto)
        {
            var exists = await _context.Users.AnyAsync(u =>
                u.Username == dto.Username ||
                u.Email == dto.Email ||
                u.DocumentNumber == dto.DocumentNumber
            );

            if (exists)
                return ServiceResult<object>.Fail("El usuario, correo o documento ya existe.");

            var roleExists = await _context.Roles.AnyAsync(r => r.Id == dto.RoleId);

            if (!roleExists)
                return ServiceResult<object>.Fail("El rol seleccionado no existe.");

            var user = new User
            {
                Username = dto.Username.Trim(),
                Name = dto.Name.Trim(),
                Email = dto.Email.Trim(),
                BirthDate = dto.BirthDate,
                DocumentType = dto.DocumentType.Trim(),
                DocumentNumber = dto.DocumentNumber.Trim(),
                RoleId = dto.RoleId,
                IsActive = dto.IsActive,
            };

            user.PasswordHash = _passwordService.HashPassword(user, dto.Password);

            _context.Users.Add(user);
            await _context.SaveChangesAsync();

            return ServiceResult<object>.Ok(new
            {
                id = user.Id
            }, "Usuario creado correctamente.");
        }

        public async Task<ServiceResult<object>> UpdateUserAsync(int id, UpdateUserDto dto)
        {
            var user = await _context.Users.FindAsync(id);

            if (user == null)
                return ServiceResult<object>.Fail("Usuario no encontrado.");

            user.Username = dto.Username.Trim();
            user.Name = dto.Name.Trim();
            user.Email = dto.Email.Trim();
            user.BirthDate = dto.BirthDate;
            user.DocumentType = dto.DocumentType.Trim();
            user.DocumentNumber = dto.DocumentNumber.Trim();
            user.RoleId = dto.RoleId;

            var wasActive = user.IsActive;
            user.IsActive = dto.IsActive;

            if (wasActive && !user.IsActive)
            {
                await UserPresenceHub.ForceLogoutUser(id, _hubContext);
            }

            if (!string.IsNullOrWhiteSpace(dto.Password))
            {
                user.PasswordHash = _passwordService.HashPassword(user, dto.Password);
            }

            await _context.SaveChangesAsync();

            return ServiceResult<object>.Ok(null!, "Usuario actualizado correctamente.");
        }

        public async Task<ServiceResult<object>> ChangePasswordAsync(int id, ChangePasswordDto dto)
        {
            var user = await _context.Users.FindAsync(id);

            if (user == null)
                return ServiceResult<object>.Fail("Usuario no encontrado.");

            user.PasswordHash = _passwordService.HashPassword(user, dto.Password);

            await _context.SaveChangesAsync();

            return ServiceResult<object>.Ok(null!, "Contraseña actualizada correctamente.");
        }

        public async Task<ServiceResult<bool>> DeleteUserAsync(int id)
        {
            var user = await _context.Users.FindAsync(id);

            if (user == null)
                return ServiceResult<bool>.Fail("Usuario no encontrado.");

            if (id == 1)
                return ServiceResult<bool>.Fail("No se puede eliminar el administrador principal.");

            await UserPresenceHub.ForceLogoutUser(id, _hubContext);

            _context.Users.Remove(user);
            await _context.SaveChangesAsync();

            return ServiceResult<bool>.Ok(true, "Usuario eliminado correctamente.");
        }

        public async Task<ServiceResult<object>> ToggleUserStatusAsync(int id)
        {
            var user = await _context.Users.FindAsync(id);

            if (user == null)
                return ServiceResult<object>.Fail("Usuario no encontrado.");

            if (id == 1)
                return ServiceResult<object>.Fail("No se puede desactivar el administrador principal.");

            user.IsActive = !user.IsActive;

            await _context.SaveChangesAsync();

            if (!user.IsActive)
            {
                await UserPresenceHub.ForceLogoutUser(id, _hubContext);
            }

            return ServiceResult<object>.Ok(new
            {
                isActive = user.IsActive
            }, user.IsActive ? "Usuario activado." : "Usuario desactivado.");
        }
    }
}