using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Cotizaciones.Api.Models
{
    public class Quote
    {
        public int Id { get; set; }

        [Required, MaxLength(30)]
        public string Number { get; set; } = null!; 

        public int ClientId { get; set; }
        public Client Client { get; set; } = null!;

        [MaxLength(20)]
        public string Status { get; set; } = "PENDING";

        public DateTime IssueDate { get; set; } = DateTime.Now;

        public DateTime ExpirationDate { get; set; }

        [Column(TypeName = "decimal(18,2)")]
        public decimal Subtotal { get; set; }

        [Column(TypeName = "decimal(18,2)")]
        public decimal Discount { get; set; }

        [Column(TypeName = "decimal(18,2)")]
        public decimal Tax { get; set; }

        [Column(TypeName = "decimal(18,2)")]
        public decimal Total { get; set; }

        public string? Notes { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.Now;

        public ICollection<QuoteItem> Items { get; set; } = new List<QuoteItem>();
    }
}