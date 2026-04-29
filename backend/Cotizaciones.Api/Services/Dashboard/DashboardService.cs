using Cotizaciones.Api.Data;
using Cotizaciones.Api.DTOs.Dashboard;
using Microsoft.EntityFrameworkCore;

namespace Cotizaciones.Api.Services.Dashboard
{
    public class DashboardService : IDashboardService
    {
        private readonly AppDbContext _context;

        public DashboardService(AppDbContext context)
        {
            _context = context;
        }

        public async Task<DashboardResponseDto> GetDashboardAsync(DashboardQueryDto request)
        {
            var query = _context.Quotes.AsQueryable();

            if (request.Month.HasValue && request.Year.HasValue)
            {
                var monthStart = new DateTime(
                    request.Year.Value,
                    request.Month.Value,
                    1,
                    0,
                    0,
                    0,
                    DateTimeKind.Utc
                );

                var nextMonth = monthStart.AddMonths(1);

                query = query.Where(q =>
                    q.CreatedAt >= monthStart &&
                    q.CreatedAt < nextMonth
                );
            }
            else
            {
                if (request.From.HasValue)
                {
                    var startDate = DateTime.SpecifyKind(
                        request.From.Value.Date,
                        DateTimeKind.Utc
                    );

                    query = query.Where(q => q.CreatedAt >= startDate);
                }

                if (request.To.HasValue)
                {
                    var endDate = DateTime.SpecifyKind(
                        request.To.Value.Date.AddDays(1),
                        DateTimeKind.Utc
                    );

                    query = query.Where(q => q.CreatedAt < endDate);
                }
            }

            var today = DateTime.UtcNow.Date;
            var tomorrow = today.AddDays(1);

            var currentMonthStart = new DateTime(
                today.Year,
                today.Month,
                1,
                0,
                0,
                0,
                DateTimeKind.Utc
            );

            var nextCurrentMonth = currentMonthStart.AddMonths(1);

            var currentYearStart = new DateTime(
                today.Year,
                1,
                1,
                0,
                0,
                0,
                DateTimeKind.Utc
            );

            var nextCurrentYear = currentYearStart.AddYears(1);

            var totalQuotes = await query.CountAsync();

            var pendingQuotes = await query.CountAsync(q => q.Status == "PENDING");
            var approvedQuotes = await query.CountAsync(q => q.Status == "APPROVED");
            var rejectedQuotes = await query.CountAsync(q => q.Status == "REJECTED");
            var cancelledQuotes = await query.CountAsync(q => q.Status == "CANCELLED");

            var sentQuotes = await query.CountAsync(q => q.Status != "PENDING");

            var quotedValue = await query
                .SumAsync(q => (decimal?)q.Total) ?? 0;

            var approvedValue = await query
                .Where(q => q.Status == "APPROVED")
                .SumAsync(q => (decimal?)q.Total) ?? 0;

            var todayIncome = await _context.Quotes
                .Where(q =>
                    q.Status == "APPROVED" &&
                    q.CreatedAt >= today &&
                    q.CreatedAt < tomorrow
                )
                .SumAsync(q => (decimal?)q.Total) ?? 0;

            var monthIncome = await _context.Quotes
                .Where(q =>
                    q.Status == "APPROVED" &&
                    q.CreatedAt >= currentMonthStart &&
                    q.CreatedAt < nextCurrentMonth
                )
                .SumAsync(q => (decimal?)q.Total) ?? 0;

            var yearIncome = await _context.Quotes
                .Where(q =>
                    q.Status == "APPROVED" &&
                    q.CreatedAt >= currentYearStart &&
                    q.CreatedAt < nextCurrentYear
                )
                .SumAsync(q => (decimal?)q.Total) ?? 0;

            decimal GetPercentage(int value)
            {
                return totalQuotes > 0
                    ? Math.Round((value / (decimal)totalQuotes) * 100, 2)
                    : 0;
            }

            var recentQuotes = await query
                .Include(q => q.Client)
                .OrderByDescending(q => q.Id)
                .Take(5)
                .Select(q => new DashboardRecentQuoteDto
                {
                    Id = q.Id,
                    Number = q.Number,
                    Status = q.Status,
                    Total = q.Total,
                    CreatedAt = q.CreatedAt,
                    ClientName = q.Client.ClientType == "PERSON"
                        ? ((q.Client.FirstName ?? "") + " " + (q.Client.LastName ?? "")).Trim()
                        : q.Client.BusinessName ?? ""
                })
                .ToListAsync();

            return new DashboardResponseDto
            {
                TotalQuotes = totalQuotes,
                PendingQuotes = pendingQuotes,
                ApprovedQuotes = approvedQuotes,
                RejectedQuotes = rejectedQuotes,
                CancelledQuotes = cancelledQuotes,
                SentQuotes = sentQuotes,

                QuotedValue = quotedValue,
                ApprovedValue = approvedValue,

                TodayIncome = todayIncome,
                MonthIncome = monthIncome,
                YearIncome = yearIncome,

                ApprovedPercentage = GetPercentage(approvedQuotes),
                PendingPercentage = GetPercentage(pendingQuotes),
                RejectedPercentage = GetPercentage(rejectedQuotes),
                CancelledPercentage = GetPercentage(cancelledQuotes),

                RecentQuotes = recentQuotes
            };
        }
    }
}