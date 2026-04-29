using System.ComponentModel.DataAnnotations;

namespace Cotizaciones.Api.Dtos.Company
{
    public class CreateCompanySettingDto
    {
        [Required]
        [RegularExpression(@"^\d{11}$", ErrorMessage = "El RUC debe tener 11 dígitos")]
        public string Ruc { get; set; } = string.Empty;

        [Required]
        [MaxLength(200)]
        public string BusinessName { get; set; } = string.Empty;

        [Required]
        [MaxLength(150)]
        public string TradeName { get; set; } = string.Empty;

        [Required]
        [MaxLength(250)]
        public string Address { get; set; } = string.Empty;

        [Required]
        public string Department { get; set; } = string.Empty;

        [Required]
        public string Province { get; set; } = string.Empty;

        [Required]
        public string District { get; set; } = string.Empty;

        [Required]
        public string Phone { get; set; } = string.Empty;

        public string? Cellphone { get; set; } // OPCIONAL

        [Required]
        [EmailAddress(ErrorMessage = "Correo inválido")]
        public string Email { get; set; } = string.Empty;

        public string? Website { get; set; } // OPCIONAL

        [Required]
        [Range(1, 365, ErrorMessage = "Debe ser mayor a 0")]
        public int QuoteValidDays { get; set; } = 7;

        [Required]
        public string QuoteTerms { get; set; } = string.Empty;

        [Required]
        public string FooterText { get; set; } = string.Empty;

        public string? LogoUrl { get; set; } // OPCIONAL
    }
}