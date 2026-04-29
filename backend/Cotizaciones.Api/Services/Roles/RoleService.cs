using Cotizaciones.Api.Common;
using Cotizaciones.Api.Data;
using Cotizaciones.Api.DTOs.Roles;
using Cotizaciones.Api.Hubs;
using Cotizaciones.Api.Models;
using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;

namespace Cotizaciones.Api.Services.Roles
{
    public class RoleService : IRoleService
    {
        private readonly AppDbContext _context;
        private readonly IHubContext<UserPresenceHub> _hubContext;

        public RoleService(
            AppDbContext context,
            IHubContext<UserPresenceHub> hubContext)
        {
            _context = context;
            _hubContext = hubContext;
        }

        public async Task<PagedResult<RoleResponseDto>> GetRolesAsync(RoleQueryDto request)
        {
            if (request.Page <= 0) request.Page = 1;
            if (request.PerPage <= 0) request.PerPage = 10;

            var query = _context.Roles
                .Include(r => r.RolePermissions)
                    .ThenInclude(rp => rp.Permission)
                .AsQueryable();

            if (!string.IsNullOrWhiteSpace(request.Search))
            {
                var search = request.Search.Trim().ToLower();

                query = query.Where(r =>
                    r.Name.ToLower().Contains(search) ||
                    r.RolePermissions.Any(rp =>
                        rp.Permission.Name.ToLower().Contains(search)
                    )
                );
            }

            var total = await query.CountAsync();

            var roles = await query
                .OrderByDescending(r => r.Id)
                .Skip((request.Page - 1) * request.PerPage)
                .Take(request.PerPage)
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

            return new PagedResult<RoleResponseDto>
            {
                Data = roles,
                Total = total,
                Page = request.Page,
                PerPage = request.PerPage,
                TotalPages = (int)Math.Ceiling(total / (double)request.PerPage)
            };
        }

        public async Task<ServiceResult<RoleResponseDto>> GetRoleByIdAsync(int id)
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
                return ServiceResult<RoleResponseDto>.Fail("Rol no encontrado.");

            return ServiceResult<RoleResponseDto>.Ok(role);
        }

        public async Task<ServiceResult<object>> CreateRoleAsync(CreateRoleDto dto)
        {
            var roleName = dto.Name.Trim();

            if (string.IsNullOrWhiteSpace(roleName))
                return ServiceResult<object>.Fail("El nombre del rol es obligatorio.");

            var exists = await _context.Roles.AnyAsync(r => r.Name == roleName);

            if (exists)
                return ServiceResult<object>.Fail("Ya existe un rol con ese nombre.");

            var permissionIds = dto.PermissionIds.Distinct().ToList();

            var validPermissionIds = await _context.Permissions
                .Where(p => permissionIds.Contains(p.Id))
                .Select(p => p.Id)
                .ToListAsync();

            if (validPermissionIds.Count != permissionIds.Count)
                return ServiceResult<object>.Fail("Uno o más permisos no existen.");

            var role = new Role
            {
                Name = roleName,
                RolePermissions = validPermissionIds
                    .Select(permissionId => new RolePermission
                    {
                        PermissionId = permissionId
                    })
                    .ToList()
            };

            _context.Roles.Add(role);
            await _context.SaveChangesAsync();

            return ServiceResult<object>.Ok(new
            {
                id = role.Id
            }, "Rol creado correctamente.");
        }

        public async Task<ServiceResult<object>> UpdateRoleAsync(int id, UpdateRoleDto dto)
        {
            var role = await _context.Roles
                .Include(r => r.RolePermissions)
                .FirstOrDefaultAsync(r => r.Id == id);

            if (role == null)
                return ServiceResult<object>.Fail("Rol no encontrado.");

            if (id == 1)
                return ServiceResult<object>.Fail("No se puede modificar el rol administrador principal.");

            var roleName = dto.Name.Trim();

            if (string.IsNullOrWhiteSpace(roleName))
                return ServiceResult<object>.Fail("El nombre del rol es obligatorio.");

            var exists = await _context.Roles.AnyAsync(r =>
                r.Id != id && r.Name == roleName
            );

            if (exists)
                return ServiceResult<object>.Fail("Ya existe otro rol con ese nombre.");

            var permissionIds = dto.PermissionIds.Distinct().ToList();

            var validPermissionIds = await _context.Permissions
                .Where(p => permissionIds.Contains(p.Id))
                .Select(p => p.Id)
                .ToListAsync();

            if (validPermissionIds.Count != permissionIds.Count)
                return ServiceResult<object>.Fail("Uno o más permisos no existen.");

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

            var affectedUserIds = await _context.Users
                .Where(u => u.RoleId == id && u.IsActive)
                .Select(u => u.Id)
                .ToListAsync();

            foreach (var userId in affectedUserIds)
            {
                await UserPresenceHub.NotifyPermissionsUpdated(userId, _hubContext);
            }

            return ServiceResult<object>.Ok(null!, "Rol actualizado correctamente.");
        }

        public async Task<ServiceResult<bool>> DeleteRoleAsync(int id)
        {
            var role = await _context.Roles
                .Include(r => r.Users)
                .Include(r => r.RolePermissions)
                .FirstOrDefaultAsync(r => r.Id == id);

            if (role == null)
                return ServiceResult<bool>.Fail("Rol no encontrado.");

            if (id == 1)
                return ServiceResult<bool>.Fail("No se puede eliminar el rol administrador principal.");

            if (role.Users.Any())
                return ServiceResult<bool>.Fail("No se puede eliminar un rol que tiene usuarios asignados.");

            _context.RolePermissions.RemoveRange(role.RolePermissions);
            _context.Roles.Remove(role);

            await _context.SaveChangesAsync();

            return ServiceResult<bool>.Ok(true, "Rol eliminado correctamente.");
        }

        public async Task<List<PermissionResponseDto>> GetPermissionsAsync()
        {
            return await _context.Permissions
                .OrderBy(p => p.Id)
                .Select(p => new PermissionResponseDto
                {
                    Id = p.Id,
                    Name = p.Name
                })
                .ToListAsync();
        }
    }
}