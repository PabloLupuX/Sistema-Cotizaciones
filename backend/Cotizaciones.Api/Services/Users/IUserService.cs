using Cotizaciones.Api.Common;
using Cotizaciones.Api.DTOs.Users;

namespace Cotizaciones.Api.Services.Users
{
    public interface IUserService
    {
        Task<object> GetUsersAsync(UserQueryDto query);
        Task<ServiceResult<UserResponseDto>> GetUserByIdAsync(int id);
        Task<ServiceResult<object>> CreateUserAsync(CreateUserDto dto);
        Task<ServiceResult<object>> UpdateUserAsync(int id, UpdateUserDto dto);
        Task<ServiceResult<object>> ChangePasswordAsync(int id, ChangePasswordDto dto);
        Task<ServiceResult<bool>> DeleteUserAsync(int id);
        Task<ServiceResult<object>> ToggleUserStatusAsync(int id);
    }
}