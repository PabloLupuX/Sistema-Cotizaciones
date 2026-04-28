namespace Cotizaciones.Api.Dtos.Company
{
    public class CompanySettingResponseDto
    {
        public int Id { get; set; }

        public string Ruc { get; set; } = string.Empty;
        public string BusinessName { get; set; } = string.Empty;
        public string? TradeName { get; set; }

        public string? Address { get; set; }
        public string? Department { get; set; }
        public string? Province { get; set; }
        public string? District { get; set; }

        public string? Phone { get; set; }
        public string? Cellphone { get; set; }

        public string? Email { get; set; }
        public string? Website { get; set; }

        public int QuoteValidDays { get; set; }

        public string? QuoteTerms { get; set; }
        public string? FooterText { get; set; }

        public string? LogoUrl { get; set; }

        public DateTime UpdatedAt { get; set; }
    }
}