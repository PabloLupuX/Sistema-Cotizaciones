using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.SignalR;

namespace Cotizaciones.Api.Hubs
{
    [Authorize]
    public class DashboardHub : Hub
    {
        public static async Task NotifyDashboardUpdated(
            IHubContext<DashboardHub> hubContext
        )
        {
            await hubContext.Clients.All.SendAsync("DashboardUpdated");
        }
    }
}