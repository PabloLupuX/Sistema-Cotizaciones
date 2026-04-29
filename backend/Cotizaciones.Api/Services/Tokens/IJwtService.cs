using Cotizaciones.Api.Models;

namespace Cotizaciones.Api.Services.Tokens
{
    public interface IJwtService
    {
        string GenerateToken(User user);
    }
}