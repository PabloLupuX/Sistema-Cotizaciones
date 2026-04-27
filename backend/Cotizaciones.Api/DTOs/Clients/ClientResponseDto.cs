namespace Cotizaciones.Api.DTOs.Clients
{
    public class ClientResponseDto
    {
        public int Id { get; set; }

        public string ClientType { get; set; } = null!;
        public string DocumentType { get; set; } = null!;
        public string DocumentNumber { get; set; } = null!;

        public string FullName { get; set; } = null!;

        public string? FirstName { get; set; }
        public string? LastName { get; set; }

        public string? BusinessName { get; set; }
        public string? TradeName { get; set; }

        public string? Phone { get; set; }
        public string? Email { get; set; }
        public string? Address { get; set; }

        public DateTime CreatedAt { get; set; }
    }
}