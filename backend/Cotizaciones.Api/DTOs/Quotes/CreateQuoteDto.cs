using System.ComponentModel.DataAnnotations;

namespace Cotizaciones.Api.DTOs.Quotes
{
    public class CreateQuoteDto
    {
        [Required]
        public int ClientId { get; set; }

        public DateTime? ExpirationDate { get; set; }

        public decimal Discount { get; set; } = 0;

        public string? Notes { get; set; }

        public List<CreateQuoteItemDto> Items { get; set; } = new();
    }

    public class CreateQuoteItemDto
    {
        [Required]
        public int ProductId { get; set; }

        public decimal Quantity { get; set; }

        public decimal Price { get; set; }
    }
}