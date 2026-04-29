namespace Cotizaciones.Api.DTOs.Quotes
{
    public class QuoteQueryDto
    {
        public string? Search { get; set; }
        public string? Status { get; set; }
        public int Page { get; set; } = 1;
        public int PerPage { get; set; } = 10;
    }
}