using Cotizaciones.Api.Data;
using Cotizaciones.Api.DTOs.Users;
using Cotizaciones.Api.Hubs;
using Cotizaciones.Api.Models;
using Cotizaciones.Api.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.SignalR;

namespace Cotizaciones.Api.Controllers
{
    [ApiController]
    [Route("api/users")]
    [Authorize]
    public class UsersController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly PasswordService _passwordService;
        private readonly ILogger<UsersController> _logger;
        private readonly IHubContext<UserPresenceHub> _hubContext;

        public UsersController(
    AppDbContext context,
    PasswordService passwordService,
    ILogger<UsersController> logger,
    IHubContext<UserPresenceHub> hubContext)
        {
            _context = context;
            _passwordService = passwordService;
            _logger = logger;
            _hubContext = hubContext;
        }

        [HttpGet]
        public async Task<IActionResult> GetUsers( //LISTAR USERS
            [FromQuery] string? search,
            [FromQuery] int? roleId,
            [FromQuery] string? documentType,
            [FromQuery] string? sortBy = "id",
            [FromQuery] string? sortDirection = "desc",
            [FromQuery] int page = 1,
            [FromQuery] int perPage = 10
        )
        //PARTE DE PAGINACION
        {
            _logger.LogInformation("Listando usuarios. Search: {Search}, RoleId: {RoleId}, DocumentType: {DocumentType}, Page: {Page}, PerPage: {PerPage}",
                search, roleId, documentType, page, perPage);

            if (page <= 0) page = 1;
            if (perPage <= 0) perPage = 10;
            if (perPage > 100) perPage = 100;

            var query = _context.Users //TRAE USUARIOS + SU ROL
                .Include(u => u.Role)
                .AsQueryable(); //
            //FILTRO DE BUSQUEDA
            if (!string.IsNullOrWhiteSpace(search))
            {
                search = search.Trim().ToLower();

                query = query.Where(u =>
                    u.Username.ToLower().Contains(search) ||
                    u.Name.ToLower().Contains(search) ||
                    u.Email.ToLower().Contains(search) ||
                    u.DocumentNumber.ToLower().Contains(search)
                );
            }//
            //FILTROS OPCIONALES
            if (roleId.HasValue)
                query = query.Where(u => u.RoleId == roleId.Value);

            if (!string.IsNullOrWhiteSpace(documentType))
                query = query.Where(u => u.DocumentType == documentType);

            //
            //ORDENAMIENTO ASC Y DESC
            query = sortBy?.ToLower() switch
            {
                "name" => sortDirection == "asc" ? query.OrderBy(u => u.Name) : query.OrderByDescending(u => u.Name),
                "email" => sortDirection == "asc" ? query.OrderBy(u => u.Email) : query.OrderByDescending(u => u.Email),
                "username" => sortDirection == "asc" ? query.OrderBy(u => u.Username) : query.OrderByDescending(u => u.Username),
                "role" => sortDirection == "asc" ? query.OrderBy(u => u.Role.Name) : query.OrderByDescending(u => u.Role.Name),
                _ => sortDirection == "asc" ? query.OrderBy(u => u.Id) : query.OrderByDescending(u => u.Id)
            };
            //
            var total = await query.CountAsync();
            //PAGINACION
            var users = await query
                .Skip((page - 1) * perPage)
                .Take(perPage)
                .Select(u => new UserResponseDto //DTO (NO DEVUELVE LA ENTIDAD COMPLETA)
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
                    IsOnline = UserPresenceHub.IsUserOnline(u.Id) //ESTADO ONLINE
                })
                .ToListAsync();

            _logger.LogInformation("Usuarios encontrados: {Total}", total);

            return Ok(new
            {
                data = users,
                pagination = new
                {
                    total,
                    page,
                    perPage,
                    totalPages = (int)Math.Ceiling(total / (double)perPage)
                }
            });
        }
        //OBTENER USUARIO
        [HttpGet("{id:int}")] //BUSCA POR ID, SI NO EXISTE (ERROR: 404)
        public async Task<IActionResult> GetUser(int id)
        {
            _logger.LogInformation("Buscando usuario con ID: {UserId}", id);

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
            {
                _logger.LogWarning("Usuario no encontrado. ID: {UserId}", id);
                return NotFound(new { message = "Usuario no encontrado." });
            }

            return Ok(user);
        }
        //CREAR USUARIO
        [HttpPost]
        public async Task<IActionResult> CreateUser(CreateUserDto dto)
        {
            _logger.LogInformation("Creando usuario: {Username}, Email: {Email}", dto.Username, dto.Email);

            var exists = await _context.Users.AnyAsync(u => //VALIDACIONES AnyAsync (VERIFICA DUPLICADOS)
                u.Username == dto.Username ||
                u.Email == dto.Email ||
                u.DocumentNumber == dto.DocumentNumber
            );

            if (exists)
            {
                _logger.LogWarning("No se pudo crear usuario. Ya existe username/email/documento.");
                return BadRequest(new { message = "El usuario, correo o documento ya existe." });
            }

            var roleExists = await _context.Roles.AnyAsync(r => r.Id == dto.RoleId);

            if (!roleExists)
            {
                _logger.LogWarning("Rol no existe. RoleId: {RoleId}", dto.RoleId);
                return BadRequest(new { message = "El rol seleccionado no existe." });
            }

            var user = new User //Crear objeto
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
            //Hashear contraseña
            user.PasswordHash = _passwordService.HashPassword(user, dto.Password);

            _context.Users.Add(user);
            await _context.SaveChangesAsync(); //Guardar

            _logger.LogInformation("Usuario creado correctamente. ID: {UserId}", user.Id);

            return CreatedAtAction(nameof(GetUser), new { id = user.Id }, new
            {
                message = "Usuario creado correctamente.",
                id = user.Id
            });
        }
        //ACTUALIZAR
        [HttpPut("{id:int}")]
        public async Task<IActionResult> UpdateUser(int id, UpdateUserDto dto)
        {
            _logger.LogInformation("Actualizando usuario ID: {UserId}", id);

            var user = await _context.Users.FindAsync(id);

            if (user == null)
            {
                _logger.LogWarning("Usuario no encontrado para actualizar. ID: {UserId}", id);
                return NotFound(new { message = "Usuario no encontrado." });
            }

            _logger.LogInformation("Password recibido: {PasswordStatus}",
                string.IsNullOrWhiteSpace(dto.Password) ? "VACÍO / NULL" : "SÍ LLEGÓ");

            user.Username = dto.Username.Trim();
            user.Name = dto.Name.Trim();
            user.Email = dto.Email.Trim();
            user.BirthDate = dto.BirthDate;
            user.DocumentType = dto.DocumentType.Trim();
            user.DocumentNumber = dto.DocumentNumber.Trim();
            user.RoleId = dto.RoleId;
            bool wasActive = user.IsActive;

            user.IsActive = dto.IsActive;

            // 🚨 Si pasa de activo → inactivo
            if (wasActive && !user.IsActive)
            {
                await UserPresenceHub.ForceLogoutUser(id, _hubContext);
            }

            if (!string.IsNullOrWhiteSpace(dto.Password)) //CONTRASEÑA OPCIONAL
            {
                var oldHash = user.PasswordHash;

                user.PasswordHash = _passwordService.HashPassword(user, dto.Password);

                _logger.LogInformation("Hash anterior: {OldHash}", oldHash);
                _logger.LogInformation("Hash nuevo: {NewHash}", user.PasswordHash);
            }
            else
            {
                _logger.LogWarning("No se actualizó la contraseña porque llegó vacía o null.");
            }

            await _context.SaveChangesAsync();

            _logger.LogInformation("Usuario actualizado correctamente. ID: {UserId}", id);

            return Ok(new { message = "Usuario actualizado correctamente." });
        }
        //CAMBIAR PASSWORD
        [HttpPatch("{id:int}/password")]
        public async Task<IActionResult> ChangePassword(int id, ChangePasswordDto dto)
        {
            _logger.LogInformation("Cambiando contraseña del usuario ID: {UserId}", id);

            var user = await _context.Users.FindAsync(id);

            if (user == null)
            {
                _logger.LogWarning("Usuario no encontrado para cambiar contraseña. ID: {UserId}", id);
                return NotFound(new { message = "Usuario no encontrado." });
            }

            var oldHash = user.PasswordHash;
            user.PasswordHash = _passwordService.HashPassword(user, dto.Password);

            _logger.LogInformation("Hash anterior: {OldHash}", oldHash);
            _logger.LogInformation("Hash nuevo: {NewHash}", user.PasswordHash);

            await _context.SaveChangesAsync();

            _logger.LogInformation("Contraseña actualizada correctamente. ID: {UserId}", id);

            return Ok(new { message = "Contraseña actualizada correctamente." });
        }
        //ELIMINAR
        [HttpDelete("{id:int}")]
        public async Task<IActionResult> DeleteUser(int id)
        {
            _logger.LogInformation("Eliminando usuario ID: {UserId}", id);

            var user = await _context.Users.FindAsync(id);

            if (user == null)
            {
                return NotFound(new { message = "Usuario no encontrado." });
            }

            if (id == 1) //NO SE PUEDE ELIMINAR EL ADMIN PRINCIPAL
            {
                return BadRequest(new
                {
                    message = "No se puede eliminar el administrador principal."
                });
            }

            await UserPresenceHub.ForceLogoutUser(id, _hubContext); //FORZAR LOGAUT EN TIEMPO

            _context.Users.Remove(user);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Usuario eliminado correctamente." });
        }
        [HttpPatch("{id:int}/status")]
        public async Task<IActionResult> ToggleUserStatus(int id)
        {
            var user = await _context.Users.FindAsync(id);

            if (user == null)
                return NotFound(new { message = "Usuario no encontrado." });

            if (id == 1)
                return BadRequest(new { message = "No se puede desactivar el administrador principal." });

            user.IsActive = !user.IsActive;

            await _context.SaveChangesAsync();

            // 🚨 Si lo desactivas → lo botamos del sistema
            if (!user.IsActive)
            {
                await UserPresenceHub.ForceLogoutUser(id, _hubContext);
            }

            return Ok(new
            {
                message = user.IsActive ? "Usuario activado." : "Usuario desactivado.",
                isActive = user.IsActive
            });
        }
    }
}