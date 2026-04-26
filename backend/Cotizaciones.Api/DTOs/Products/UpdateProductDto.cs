using System.ComponentModel.DataAnnotations;

namespace Cotizaciones.Api.DTOs.Products
{
    public class UpdateProductDto
    {
        [Required, MaxLength(150)]
        public string Name { get; set; } = null!;

        [MaxLength(500)]
        public string? Description { get; set; }

        [Required, MaxLength(20)]
        public string Type { get; set; } = "Product";

        [Required, MaxLength(30)]
        public string Unit { get; set; } = "unidad";

        [Range(0, double.MaxValue, ErrorMessage = "El precio base no puede ser negativo")]
        public decimal BasePrice { get; set; }

        [MaxLength(50)]
        public string? Sku { get; set; }

        public bool IsActive { get; set; } = true;
    }
}