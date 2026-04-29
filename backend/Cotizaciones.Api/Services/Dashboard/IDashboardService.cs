using Cotizaciones.Api.DTOs.Dashboard;

namespace Cotizaciones.Api.Services.Dashboard
{
    public interface IDashboardService
    {
        Task<DashboardResponseDto> GetDashboardAsync(DashboardQueryDto query);
    }
}