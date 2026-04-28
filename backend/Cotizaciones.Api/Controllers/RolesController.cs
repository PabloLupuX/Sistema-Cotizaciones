using Cotizaciones.Api.Data;
using Cotizaciones.Api.DTOs.Roles;
using Cotizaciones.Api.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Cotizaciones.Api.Hubs;
using Microsoft.AspNetCore.SignalR;

namespace Cotizaciones.Api.Controllers
{


    [ApiController]
    [Route("api/roles")]
    [Authorize]
    public class RolesController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly IHubContext<UserPresenceHub> _hubContext;

        public RolesController(AppDbContext context, IHubContext<UserPresenceHub> hubContext)
        {
            _context = context;
            _hubContext = hubContext;
        }

        [HttpGet]
        public async Task<IActionResult> GetRoles()
        {
            var roles = await _context.Roles
                .Include(r => r.RolePermissions)
                    .ThenInclude(rp => rp.Permission)
                .OrderBy(r => r.Id)
                .Select(r => new RoleResponseDto
                {
                    Id = r.Id,
                    Name = r.Name,
                    Permissions = r.RolePermissions
                        .Select(rp => new PermissionResponseDto
                        {
                            Id = rp.Permission.Id,
                            Name = rp.Permission.Name
                        })
                        .ToList()
                })
                .ToListAsync();

            return Ok(roles);
        }

        [HttpGet("{id:int}")]
        public async Task<IActionResult> GetRole(int id)
        {
            var role = await _context.Roles
                .Include(r => r.RolePermissions)
                    .ThenInclude(rp => rp.Permission)
                .Where(r => r.Id == id)
                .Select(r => new RoleResponseDto
                {
                    Id = r.Id,
                    Name = r.Name,
                    Permissions = r.RolePermissions
                        .Select(rp => new PermissionResponseDto
                        {
                            Id = rp.Permission.Id,
                            Name = rp.Permission.Name
                        })
                        .ToList()
                })
                .FirstOrDefaultAsync();

            if (role == null)
                return NotFound(new { message = "Rol no encontrado." });

            return Ok(role);
        }

        [HttpPost]
        public async Task<IActionResult> CreateRole(CreateRoleDto dto)
        {
            var roleName = dto.Name.Trim();

            var exists = await _context.Roles.AnyAsync(r => r.Name == roleName);

            if (exists)
                return BadRequest(new { message = "Ya existe un rol con ese nombre." });

            var validPermissionIds = await _context.Permissions
                .Where(p => dto.PermissionIds.Contains(p.Id))
                .Select(p => p.Id)
                .ToListAsync();

            if (validPermissionIds.Count != dto.PermissionIds.Distinct().Count())
                return BadRequest(new { message = "Uno o más permisos no existen." });

            var role = new Role
            {
                Name = roleName,
                RolePermissions = validPermissionIds
                    .Distinct()
                    .Select(permissionId => new RolePermission
                    {
                        PermissionId = permissionId
                    })
                    .ToList()
            };

            _context.Roles.Add(role);
            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Rol creado correctamente.",
                id = role.Id
            });
        }

        [HttpPut("{id:int}")]
        public async Task<IActionResult> UpdateRole(int id, UpdateRoleDto dto)
        {
            var role = await _context.Roles
                .Include(r => r.RolePermissions)
                .FirstOrDefaultAsync(r => r.Id == id);

            if (role == null)
                return NotFound(new { message = "Rol no encontrado." });

            if (id == 1)
                return BadRequest(new { message = "No se puede modificar el rol administrador principal." });

            var roleName = dto.Name.Trim();

            var exists = await _context.Roles.AnyAsync(r =>
                r.Id != id && r.Name == roleName
            );

            if (exists)
                return BadRequest(new { message = "Ya existe otro rol con ese nombre." });

            var permissionIds = dto.PermissionIds.Distinct().ToList();

            var validPermissionIds = await _context.Permissions
                .Where(p => permissionIds.Contains(p.Id))
                .Select(p => p.Id)
                .ToListAsync();

            if (validPermissionIds.Count != permissionIds.Count)
                return BadRequest(new { message = "Uno o más permisos no existen." });

            role.Name = roleName;

            _context.RolePermissions.RemoveRange(role.RolePermissions);

            role.RolePermissions = validPermissionIds
                .Select(permissionId => new RolePermission
                {
                    RoleId = role.Id,
                    PermissionId = permissionId
                })
                .ToList();

            await _context.SaveChangesAsync();

            // Obtener usuarios afectados por ese rol
            var affectedUserIds = await _context.Users
                .Where(u => u.RoleId == id && u.IsActive)
                .Select(u => u.Id)
                .ToListAsync();

            // 🔥 Notificar en tiempo real
            foreach (var userId in affectedUserIds)
            {
                await UserPresenceHub.NotifyPermissionsUpdated(userId, _hubContext);
            }

            return Ok(new { message = "Rol actualizado correctamente." });
        }

        [HttpDelete("{id:int}")]
        public async Task<IActionResult> DeleteRole(int id)
        {
            var role = await _context.Roles
                .Include(r => r.Users)
                .Include(r => r.RolePermissions)
                .FirstOrDefaultAsync(r => r.Id == id);

            if (role == null)
                return NotFound(new { message = "Rol no encontrado." });

            if (id == 1)
                return BadRequest(new { message = "No se puede eliminar el rol administrador principal." });

            if (role.Users.Any())
                return BadRequest(new { message = "No se puede eliminar un rol que tiene usuarios asignados." });

            _context.RolePermissions.RemoveRange(role.RolePermissions);
            _context.Roles.Remove(role);

            await _context.SaveChangesAsync();

            return Ok(new { message = "Rol eliminado correctamente." });
        }

        [HttpGet("permissions")]
        public async Task<IActionResult> GetPermissions()
        {
            var permissions = await _context.Permissions
                .OrderBy(p => p.Id)
                .Select(p => new PermissionResponseDto
                {
                    Id = p.Id,
                    Name = p.Name
                })
                .ToListAsync();

            return Ok(permissions);
        }
    }
}