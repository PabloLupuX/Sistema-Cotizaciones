namespace Cotizaciones.Api.DTOs.Quotes
{
    public class QuoteResponseDto
    {
        public int Id { get; set; }
        public string ClientName { get; set; } = null!;
        public decimal Total { get; set; }
        public string Status { get; set; } = null!;
        public DateTime CreatedAt { get; set; }
    }
}