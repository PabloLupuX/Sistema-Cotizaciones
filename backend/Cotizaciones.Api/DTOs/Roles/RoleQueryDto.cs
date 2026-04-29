namespace Cotizaciones.Api.DTOs.Roles
{
    public class RoleQueryDto
    {
        public string? Search { get; set; }
        public int Page { get; set; } = 1;
        public int PerPage { get; set; } = 10;
    }
}