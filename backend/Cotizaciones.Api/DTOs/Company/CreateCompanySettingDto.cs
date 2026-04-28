using System.ComponentModel.DataAnnotations;

namespace Cotizaciones.Api.Dtos.Company
{
    public class CreateCompanySettingDto
    {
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

        public string? Department { get; set; }
        public string? Province { get; set; }
        public string? District { get; set; }

        public string? Phone { get; set; }
        public string? Cellphone { get; set; }

        [EmailAddress]
        public string? Email { get; set; }

        public string? Website { get; set; }

        public int QuoteValidDays { get; set; } = 7;

        public string? QuoteTerms { get; set; }
        public string? FooterText { get; set; }

        public string? LogoUrl { get; set; }
    }
}