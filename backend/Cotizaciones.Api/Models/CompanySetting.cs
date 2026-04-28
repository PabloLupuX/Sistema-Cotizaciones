using System.ComponentModel.DataAnnotations;

namespace Cotizaciones.Api.Models
{
    public class CompanySetting
    {
        public int Id { get; set; }

        [Required]
        [MaxLength(11)]
        public string Ruc { get; set; } = string.Empty;

        [Required]
        [MaxLength(200)]
        public string BusinessName { get; set; } = string.Empty;

        [MaxLength(150)]
        public string? TradeName { get; set; }

        [MaxLength(250)]
        public string? Address { get; set; }

        [MaxLength(100)]
        public string? Department { get; set; }

        [MaxLength(100)]
        public string? Province { get; set; }

        [MaxLength(100)]
        public string? District { get; set; }

        [MaxLength(20)]
        public string? Phone { get; set; }

        [MaxLength(20)]
        public string? Cellphone { get; set; }

        [MaxLength(150)]
        public string? Email { get; set; }

        [MaxLength(200)]
        public string? Website { get; set; }

        public int QuoteValidDays { get; set; } = 7;

        [MaxLength(500)]
        public string? QuoteTerms { get; set; }

        [MaxLength(500)]
        public string? FooterText { get; set; }

        public string? LogoUrl { get; set; }

        public DateTime UpdatedAt { get; set; } = DateTime.Now;
    }
}