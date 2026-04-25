using System.ComponentModel.DataAnnotations;

namespace Cotizaciones.Api.DTOs
{
    public class CreateClientDto
    {
        [Required]
        public string DocumentType { get; set; } = null!;

        [Required]
        public string DocumentNumber { get; set; } = null!;

        [Required]
        [MaxLength(150)]
        public string Name { get; set; } = null!;

        [RegularExpression(@"^\d{9}$", ErrorMessage = "Teléfono inválido")]
        public string? Phone { get; set; }

        [EmailAddress]
        public string? Email { get; set; }

        public string? Address { get; set; }
    }
}