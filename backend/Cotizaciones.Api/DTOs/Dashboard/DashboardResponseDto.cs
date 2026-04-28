namespace Cotizaciones.Api.DTOs.Dashboard
{
    public class DashboardResponseDto
    {
        public int TotalQuotes { get; set; }
        public int PendingQuotes { get; set; }
        public int ApprovedQuotes { get; set; }
        public int RejectedQuotes { get; set; }
        public int CancelledQuotes { get; set; }
        public int SentQuotes { get; set; }

        public decimal QuotedValue { get; set; }
        public decimal ApprovedValue { get; set; }

        public decimal TodayIncome { get; set; }
        public decimal MonthIncome { get; set; }
        public decimal YearIncome { get; set; }

        public decimal ApprovedPercentage { get; set; }
        public decimal PendingPercentage { get; set; }
        public decimal RejectedPercentage { get; set; }
        public decimal CancelledPercentage { get; set; }

        public List<DashboardRecentQuoteDto> RecentQuotes { get; set; } = new();
    }

    public class DashboardRecentQuoteDto
    {
        public int Id { get; set; }
        public string Number { get; set; } = string.Empty;
        public string ClientName { get; set; } = string.Empty;
        public string Status { get; set; } = string.Empty;
        public decimal Total { get; set; }
        public DateTime CreatedAt { get; set; }
    }
}