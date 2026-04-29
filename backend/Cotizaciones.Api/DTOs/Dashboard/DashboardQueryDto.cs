namespace Cotizaciones.Api.DTOs.Dashboard
{
    public class DashboardQueryDto
    {
        public DateTime? From { get; set; }
        public DateTime? To { get; set; }
        public int? Month { get; set; }
        public int? Year { get; set; }
    }
}