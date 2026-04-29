namespace Cotizaciones.Api.Models
{
    public class Client
    {
        public int Id { get; set; }

        // PERSON | COMPANY
        public string ClientType { get; set; } = null!;

        // DNI | RUC | CE
        public string DocumentType { get; set; } = null!;
        public string DocumentNumber { get; set; } = null!;

        // Persona
        public string? FirstName { get; set; }
        public string? LastName { get; set; }

        // Empresa
        public string? BusinessName { get; set; }
        public string? TradeName { get; set; }

        // Contacto
        public string? Phone { get; set; }
        public string? Email { get; set; }
        public string? Address { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        public string FullName =>
            ClientType == "PERSON"
                ? $"{FirstName} {LastName}".Trim()
                : BusinessName ?? "";
    }
}