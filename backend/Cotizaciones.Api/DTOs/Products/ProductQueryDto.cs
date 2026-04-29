namespace Cotizaciones.Api.DTOs.Products
{
    public class ProductQueryDto
    {
        public string? Search { get; set; }
        public string? Type { get; set; }
        public string? Unit { get; set; }
        public bool? IsActive { get; set; }
        public int Page { get; set; } = 1;
        public int PerPage { get; set; } = 10;
    }
}