using Cotizaciones.Api.Common;
using Cotizaciones.Api.DTOs.Roles;

namespace Cotizaciones.Api.Services.Roles
{
    public interface IRoleService
    {
        Task<PagedResult<RoleResponseDto>> GetRolesAsync(RoleQueryDto query);
        Task<ServiceResult<RoleResponseDto>> GetRoleByIdAsync(int id);
        Task<ServiceResult<object>> CreateRoleAsync(CreateRoleDto dto);
        Task<ServiceResult<object>> UpdateRoleAsync(int id, UpdateRoleDto dto);
        Task<ServiceResult<bool>> DeleteRoleAsync(int id);
        Task<List<PermissionResponseDto>> GetPermissionsAsync();
    }
}