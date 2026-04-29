using Cotizaciones.Api.Data;
using Cotizaciones.Api.DTOs.Reports;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Cotizaciones.Api.Controllers
{
    [ApiController]
    [Route("api/reports")]
    [Authorize]
    public class ReportsController : ControllerBase
    {
        private readonly AppDbContext _context;

        public ReportsController(AppDbContext context)
        {
            _context = context;
        }

        [HttpGet("quotes")]
        [Authorize(Policy = "view_report")]
        public async Task<IActionResult> GetQuotesReport(
            [FromQuery] DateTime? from,
            [FromQuery] DateTime? to
        )
        {
            var startDate = from.HasValue
    ? DateTime.SpecifyKind(from.Value.Date, DateTimeKind.Utc)
    : DateTime.UtcNow.Date.AddDays(-30);

            var endDate = to.HasValue
                ? DateTime.SpecifyKind(to.Value.Date.AddDays(1), DateTimeKind.Utc)
                : DateTime.UtcNow.Date.AddDays(1);

            if (startDate > endDate)
                return BadRequest(new { message = "La fecha inicial no puede ser mayor a la fecha final." });

            var query = _context.Quotes
                .AsNoTracking()
                .Where(q => q.CreatedAt >= startDate && q.CreatedAt < endDate);

            var quotes = await query.ToListAsync();

            var daily = quotes
                .GroupBy(q => q.CreatedAt.Date)
                .OrderBy(g => g.Key)
                .Select(g => new DailyReportDto
                {
                    Date = g.Key,
                    TotalQuotes = g.Count(),
                    ApprovedQuotes = g.Count(q => q.Status == "APPROVED"),
                    PendingQuotes = g.Count(q => q.Status == "PENDING"),
                    TotalAmount = g.Sum(q => q.Total)
                })
                .ToList();

            var response = new ReportSummaryDto
            {
                From = startDate,
                To = endDate,
                TotalQuotes = quotes.Count,
                PendingQuotes = quotes.Count(q => q.Status == "PENDING"),
                ApprovedQuotes = quotes.Count(q => q.Status == "APPROVED"),
                RejectedQuotes = quotes.Count(q => q.Status == "REJECTED"),
                CancelledQuotes = quotes.Count(q => q.Status == "CANCELLED"),

                Subtotal = quotes.Sum(q => q.Subtotal),
                Discount = quotes.Sum(q => q.Discount),
                Tax = quotes.Sum(q => q.Tax),
                Total = quotes.Sum(q => q.Total),

                Daily = daily
            };

            return Ok(response);
        }

        [HttpGet("quotes/today")]
        [Authorize(Policy = "view_report")]
        public async Task<IActionResult> GetTodayQuotesReport()
        {
            var today = DateTime.UtcNow.Date;
            var tomorrow = today.AddDays(1);

            var quotes = await _context.Quotes
                .AsNoTracking()
                .Where(q => q.CreatedAt >= today && q.CreatedAt < tomorrow)
                .ToListAsync();

            return Ok(new
            {
                date = today,
                totalQuotes = quotes.Count,
                pendingQuotes = quotes.Count(q => q.Status == "PENDING"),
                approvedQuotes = quotes.Count(q => q.Status == "APPROVED"),
                rejectedQuotes = quotes.Count(q => q.Status == "REJECTED"),
                cancelledQuotes = quotes.Count(q => q.Status == "CANCELLED"),
                subtotal = quotes.Sum(q => q.Subtotal),
                discount = quotes.Sum(q => q.Discount),
                tax = quotes.Sum(q => q.Tax),
                total = quotes.Sum(q => q.Total)
            });
        }
    }
}