using Cotizaciones.Api.Common;
using Cotizaciones.Api.DTOs.Auth;
using System.Security.Claims;

namespace Cotizaciones.Api.Services.Auth
{
    public interface IAuthService
    {
        Task<ServiceResult<object>> RegisterAsync(RegisterUserDto dto);
        Task<ServiceResult<object>> LoginAsync(LoginDto dto);
        Task<ServiceResult<object>> MeAsync(ClaimsPrincipal userClaims);
    }
}