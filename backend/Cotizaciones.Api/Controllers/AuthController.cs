using Cotizaciones.Api.Data;
using Cotizaciones.Api.DTOs.Auth;
using Cotizaciones.Api.Models;
using Cotizaciones.Api.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.AspNetCore.Authorization;

namespace Cotizaciones.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly PasswordService _passwordService;
        private readonly IConfiguration _configuration;

        public AuthController(
            AppDbContext context,
            PasswordService passwordService,
            IConfiguration configuration)
        {
            _context = context;
            _passwordService = passwordService;
            _configuration = configuration;
        }

        [HttpPost("register")]
        public async Task<IActionResult> Register(RegisterUserDto dto)
        {
            var exists = await _context.Users.AnyAsync(u =>
                u.Email == dto.Email || u.Username == dto.Username);

            if (exists)
                return BadRequest("El usuario o correo ya existe.");

            var roleExists = await _context.Roles.AnyAsync(r => r.Id == dto.RoleId);

            if (!roleExists)
                return BadRequest("El rol no existe.");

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

            return Ok(new
            {
                message = "Usuario creado correctamente",
                user.Id,
                user.Username,
                user.Name,
                user.Email,
                user.RoleId
            });
        }

        [HttpPost("login")]
        public async Task<IActionResult> Login(LoginDto dto)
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
                return Unauthorized("Credenciales incorrectas.");
            if (!user.IsActive)
            {
                return Unauthorized(new { message = "Usuario desactivado." });
            }
            var validPassword = _passwordService.VerifyPassword(
                user,
                password,
                user.PasswordHash
            );

            if (!validPassword)
                return Unauthorized("Credenciales incorrectas.");

            var permissions = user.Role.RolePermissions
                .Select(rp => rp.Permission.Name)
                .ToList();

            var token = GenerateJwtToken(user);

            return Ok(new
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

        [HttpGet("me")]
        [Authorize]
        public async Task<IActionResult> Me()
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

            if (!int.TryParse(userIdClaim, out int userId))
                return Unauthorized(new { message = "Token inválido." });

            var user = await _context.Users
                .Include(u => u.Role)
                    .ThenInclude(r => r.RolePermissions)
                        .ThenInclude(rp => rp.Permission)
                .FirstOrDefaultAsync(u => u.Id == userId);

            if (user == null || !user.IsActive)
                return Unauthorized(new { message = "Usuario no válido o desactivado." });

            var permissions = user.Role.RolePermissions
                .Select(rp => rp.Permission.Name)
                .ToList();

            var token = GenerateJwtToken(user);

            return Ok(new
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

        private string GenerateJwtToken(User user)
        {
            var key = _configuration["Jwt:Key"]!;
            var securityKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(key));
            var credentials = new SigningCredentials(securityKey, SecurityAlgorithms.HmacSha256);

            var claims = new List<Claim>
    {
        new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
        new Claim(ClaimTypes.Name, user.Name),
        new Claim("username", user.Username),
        new Claim(ClaimTypes.Email, user.Email),
        new Claim(ClaimTypes.Role, user.Role.Name)
    };

            foreach (var permission in user.Role.RolePermissions.Select(rp => rp.Permission.Name))
            {
                claims.Add(new Claim("permission", permission));
            }

            var expiresInMinutes = Convert.ToDouble(_configuration["Jwt:ExpiresInMinutes"]);

            var token = new JwtSecurityToken(
                issuer: _configuration["Jwt:Issuer"],
                audience: _configuration["Jwt:Audience"],
                claims: claims,
                expires: DateTime.Now.AddMinutes(expiresInMinutes),
                signingCredentials: credentials
            );

            return new JwtSecurityTokenHandler().WriteToken(token);
        }
    }
}