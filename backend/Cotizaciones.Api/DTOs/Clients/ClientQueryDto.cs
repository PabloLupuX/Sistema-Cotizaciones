namespace Cotizaciones.Api.DTOs.Clients
{
    public class ClientQueryDto
    {
        public string? Search { get; set; }
        public string? ClientType { get; set; }
        public int Page { get; set; } = 1;
        public int PerPage { get; set; } = 10;
    }
}