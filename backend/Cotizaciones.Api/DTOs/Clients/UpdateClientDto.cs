using System.ComponentModel.DataAnnotations;

namespace Cotizaciones.Api.DTOs.Clients
{
    public class UpdateClientDto
    {
        [Required]
        public string ClientType { get; set; } = null!;

        [Required]
        public string DocumentType { get; set; } = null!;

        [Required]
        public string DocumentNumber { get; set; } = null!;

        public string? FirstName { get; set; }
        public string? LastName { get; set; }

        public string? BusinessName { get; set; }
        public string? TradeName { get; set; }

        public string? Phone { get; set; }

        [EmailAddress]
        public string? Email { get; set; }

        public string? Address { get; set; }
    }
}