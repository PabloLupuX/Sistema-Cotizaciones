namespace Cotizaciones.Api.DTOs.Products
{
    public class ProductResponseDto
    {
        public int Id { get; set; }

        public string Name { get; set; } = null!;

        public string? Description { get; set; }

        public string Type { get; set; } = null!;

        public string Unit { get; set; } = null!;

        public decimal BasePrice { get; set; }

        public string? Sku { get; set; }

        public bool IsActive { get; set; }
    }
}