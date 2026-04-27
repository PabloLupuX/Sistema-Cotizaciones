using System.ComponentModel.DataAnnotations.Schema;

namespace Cotizaciones.Api.Models
{
    public class QuoteItem
    {
        public int Id { get; set; }

        public int QuoteId { get; set; }
        public Quote Quote { get; set; } = null!;

        public int ProductId { get; set; }
        public Product Product { get; set; } = null!;

        public string Name { get; set; } = null!; // snapshot

        public string Unit { get; set; } = null!;

        [Column(TypeName = "decimal(18,2)")]
        public decimal Quantity { get; set; }

        [Column(TypeName = "decimal(18,2)")]
        public decimal Price { get; set; }

        [Column(TypeName = "decimal(18,2)")]
        public decimal Total { get; set; }
    }
}