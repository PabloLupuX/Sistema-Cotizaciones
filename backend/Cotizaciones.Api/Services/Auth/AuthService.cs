using Cotizaciones.Api.Common;
using Cotizaciones.Api.Data;
using Cotizaciones.Api.DTOs.Auth;
using Cotizaciones.Api.Models;
using Cotizaciones.Api.Services.Tokens;
using Microsoft.EntityFrameworkCore;
using System.Security.Claims;

namespace Cotizaciones.Api.Services.Auth
{
    public class AuthService : IAuthService
    {
        private readonly AppDbContext _context;
        private readonly PasswordService _passwordService;
        private readonly IJwtService _jwtService;

        public AuthService(
            AppDbContext context,
            PasswordService passwordService,
            IJwtService jwtService)
        {
            _context = context;
            _passwordService = passwordService;
            _jwtService = jwtService;
        }

        public async Task<ServiceResult<object>> RegisterAsync(RegisterUserDto dto)
        {
            var exists = await _context.Users.AnyAsync(u =>
                u.Email == dto.Email || u.Username == dto.Username);

            if (exists)
                return ServiceResult<object>.Fail("El usuario o correo ya existe.");

            var roleExists = await _context.Roles.AnyAsync(r => r.Id == dto.RoleId);

            if (!roleExists)
                return ServiceResult<object>.Fail("El rol no existe.");

            var user = new User
            {
                Username = dto.Username,
                Name = dto.Name,
                Email = dto.Email,
                BirthDate = dto.BirthDate,
                DocumentType = dto.DocumentType,
                DocumentNumber = dto.DocumentNumber,
                RoleId = dto.RoleId
            };

            user.PasswordHash = _passwordService.HashPassword(user, dto.Password);

            _context.Users.Add(user);
            await _context.SaveChangesAsync();

            return ServiceResult<object>.Ok(new
            {
                message = "Usuario creado correctamente",
                user.Id,
                user.Username,
                user.Name,
                user.Email,
                user.RoleId
            });
        }

        public async Task<ServiceResult<object>> LoginAsync(LoginDto dto)
        {
            var identifier = dto.Identifier.Trim();
            var password = dto.Password.Trim();

            var user = await _context.Users
                .Include(u => u.Role)
                    .ThenInclude(r => r.RolePermissions)
                        .ThenInclude(rp => rp.Permission)
                .FirstOrDefaultAsync(u =>
                    u.Email == identifier || u.Username == identifier);

            if (user == null)
                return ServiceResult<object>.Fail("Credenciales incorrectas.");

            if (!user.IsActive)
                return ServiceResult<object>.Fail("Usuario desactivado.");

            var validPassword = _passwordService.VerifyPassword(
                user,
                password,
                user.PasswordHash
            );

            if (!validPassword)
                return ServiceResult<object>.Fail("Credenciales incorrectas.");

            var permissions = user.Role.RolePermissions
                .Select(rp => rp.Permission.Name)
                .ToList();

            var token = _jwtService.GenerateToken(user);

            return ServiceResult<object>.Ok(new
            {
                token,
                user = new
                {
                    user.Id,
                    user.Username,
                    user.Name,
                    user.Email,
                    role = user.Role.Name
                },
                permissions
            });
        }

        public async Task<ServiceResult<object>> MeAsync(ClaimsPrincipal userClaims)
        {
            var userIdClaim = userClaims.FindFirst(ClaimTypes.NameIdentifier)?.Value;

            if (!int.TryParse(userIdClaim, out int userId))
                return ServiceResult<object>.Fail("Token inválido.");

            var user = await _context.Users
                .Include(u => u.Role)
                    .ThenInclude(r => r.RolePermissions)
                        .ThenInclude(rp => rp.Permission)
                .FirstOrDefaultAsync(u => u.Id == userId);

            if (user == null || !user.IsActive)
                return ServiceResult<object>.Fail("Usuario no válido o desactivado.");

            var permissions = user.Role.RolePermissions
                .Select(rp => rp.Permission.Name)
                .ToList();

            var token = _jwtService.GenerateToken(user);

            return ServiceResult<object>.Ok(new
            {
                token,
                user = new
                {
                    user.Id,
                    user.Username,
                    user.Name,
                    user.Email,
                    role = user.Role.Name
                },
                permissions
            });
        }
    }
}