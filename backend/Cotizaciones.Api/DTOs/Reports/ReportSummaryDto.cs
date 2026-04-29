namespace Cotizaciones.Api.DTOs.Reports
{
    public class ReportSummaryDto
    {
        public DateTime From { get; set; }
        public DateTime To { get; set; }

        public int TotalQuotes { get; set; }
        public int PendingQuotes { get; set; }
        public int ApprovedQuotes { get; set; }
        public int RejectedQuotes { get; set; }
        public int CancelledQuotes { get; set; }

        public decimal Subtotal { get; set; }
        public decimal Discount { get; set; }
        public decimal Tax { get; set; }
        public decimal Total { get; set; }

        public List<DailyReportDto> Daily { get; set; } = new();
    }

    public class DailyReportDto
    {
        public DateTime Date { get; set; }
        public int TotalQuotes { get; set; }
        public int ApprovedQuotes { get; set; }
        public int PendingQuotes { get; set; }
        public decimal TotalAmount { get; set; }
    }
}