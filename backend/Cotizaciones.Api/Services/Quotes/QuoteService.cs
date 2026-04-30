using Cotizaciones.Api.Common;
using Cotizaciones.Api.Data;
using Cotizaciones.Api.DTOs.Quotes;
using Cotizaciones.Api.Hubs;
using Cotizaciones.Api.Models;
//using Cotizaciones.Api.Services.PDF;
using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;

namespace Cotizaciones.Api.Services.Quotes
{
    public class QuoteService : IQuoteService
    {
        private readonly AppDbContext _context;
        private readonly IHubContext<DashboardHub> _dashboardHub;

        public QuoteService(
            AppDbContext context,
            IHubContext<DashboardHub> dashboardHub)
        {
            _context = context;
            _dashboardHub = dashboardHub;
        }

        public async Task<object> GetQuotesAsync(QuoteQueryDto request)
        {
            if (request.Page <= 0) request.Page = 1;
            if (request.PerPage <= 0) request.PerPage = 10;

            var query = _context.Quotes
                .Include(q => q.Client)
                .AsQueryable();

            if (!string.IsNullOrWhiteSpace(request.Status))
            {
                var status = request.Status.Trim().ToUpper();
                query = query.Where(q => q.Status == status);
            }

            if (!string.IsNullOrWhiteSpace(request.Search))
            {
                var search = request.Search.Trim().ToLower();

                query = query.Where(q =>
                    q.Number.ToLower().Contains(search) ||
                    q.Client.DocumentNumber.ToLower().Contains(search) ||
                    (q.Client.FirstName != null && q.Client.FirstName.ToLower().Contains(search)) ||
                    (q.Client.LastName != null && q.Client.LastName.ToLower().Contains(search)) ||
                    (q.Client.BusinessName != null && q.Client.BusinessName.ToLower().Contains(search))
                );
            }

            var total = await query.CountAsync();

            var data = await query
                .OrderByDescending(q => q.Id)
                .Skip((request.Page - 1) * request.PerPage)
                .Take(request.PerPage)
                .Select(q => new
                {
                    q.Id,
                    q.Number,
                    q.Status,
                    q.IssueDate,
                    q.ExpirationDate,
                    q.Subtotal,
                    q.Discount,
                    q.Tax,
                    q.Total,
                    q.CreatedAt,
                    Client = new
                    {
                        q.Client.Id,
                        q.Client.ClientType,
                        q.Client.DocumentType,
                        q.Client.DocumentNumber,
                        FullName = q.Client.ClientType == "PERSON"
                            ? ((q.Client.FirstName ?? "") + " " + (q.Client.LastName ?? "")).Trim()
                            : q.Client.BusinessName ?? ""
                    }
                })
                .ToListAsync();

            return new
            {
                data,
                total,
                page = request.Page,
                perPage = request.PerPage,
                totalPages = (int)Math.Ceiling(total / (double)request.PerPage)
            };
        }

        public async Task<ServiceResult<object>> GetQuoteByIdAsync(int id)
        {
            var quote = await _context.Quotes
                .Include(q => q.Client)
                .Include(q => q.Items)
                    .ThenInclude(i => i.Product)
                .FirstOrDefaultAsync(q => q.Id == id);

            if (quote == null)
                return ServiceResult<object>.Fail("Cotización no encontrada.");

            var data = new
            {
                quote.Id,
                quote.Number,
                quote.Status,
                quote.IssueDate,
                quote.ExpirationDate,
                quote.Subtotal,
                quote.Discount,
                quote.Tax,
                quote.Total,
                quote.Notes,
                quote.CreatedAt,
                Client = new
                {
                    quote.Client.Id,
                    quote.Client.ClientType,
                    quote.Client.DocumentType,
                    quote.Client.DocumentNumber,
                    quote.Client.Phone,
                    quote.Client.Email,
                    quote.Client.Address,
                    FullName = quote.Client.FullName
                },
                Items = quote.Items.Select(i => new
                {
                    i.Id,
                    i.ProductId,
                    i.Name,
                    i.Unit,
                    i.Quantity,
                    i.Price,
                    i.Total
                })
            };

            return ServiceResult<object>.Ok(data);
        }

        public async Task<ServiceResult<object>> CreateQuoteAsync(CreateQuoteDto dto)
        {
            var client = await _context.Clients.FindAsync(dto.ClientId);

            if (client == null)
                return ServiceResult<object>.Fail("Cliente no válido.");

            if (dto.Items == null || dto.Items.Count == 0)
                return ServiceResult<object>.Fail("Debe agregar al menos un producto o servicio.");

            if (dto.Discount < 0)
                return ServiceResult<object>.Fail("El descuento no puede ser negativo.");

            decimal subtotal = 0;
            var items = new List<QuoteItem>();

            foreach (var item in dto.Items)
            {
                if (item.Quantity <= 0)
                    return ServiceResult<object>.Fail("La cantidad debe ser mayor a 0.");

                if (item.Price < 0)
                    return ServiceResult<object>.Fail("El precio no puede ser negativo.");

                var product = await _context.Products.FindAsync(item.ProductId);

                if (product == null)
                    return ServiceResult<object>.Fail("Uno de los productos o servicios no existe.");

                if (!product.IsActive)
                    return ServiceResult<object>.Fail($"El producto o servicio '{product.Name}' está inactivo.");

                var itemTotal = item.Quantity * item.Price;
                subtotal += itemTotal;

                items.Add(new QuoteItem
                {
                    ProductId = product.Id,
                    Name = product.Name,
                    Unit = product.Unit,
                    Quantity = item.Quantity,
                    Price = item.Price,
                    Total = itemTotal
                });
            }

            if (dto.Discount > subtotal)
                return ServiceResult<object>.Fail("El descuento no puede ser mayor al subtotal.");

            var taxableBase = subtotal - dto.Discount;
            var tax = taxableBase * 0.18m;
            var total = taxableBase + tax;

            var lastQuoteId = await _context.Quotes
                .OrderByDescending(q => q.Id)
                .Select(q => q.Id)
                .FirstOrDefaultAsync();

            var quoteNumber = $"COT-{(lastQuoteId + 1).ToString("D6")}";

            var quote = new Quote
            {
                Number = quoteNumber,
                ClientId = dto.ClientId,
                Status = "PENDING",
                Subtotal = subtotal,
                Discount = dto.Discount,
                Tax = tax,
                Total = total,
                Notes = dto.Notes?.Trim(),
                Items = items,
                IssueDate = DateTime.UtcNow,
                ExpirationDate = dto.ExpirationDate?.ToUniversalTime() ?? DateTime.UtcNow.AddDays(7),
                CreatedAt = DateTime.UtcNow
            };

            _context.Quotes.Add(quote);
            await _context.SaveChangesAsync();

            await DashboardHub.NotifyDashboardUpdated(_dashboardHub);

            return ServiceResult<object>.Ok(new
            {
                quote.Id,
                quote.Number,
                quote.Status,
                quote.Subtotal,
                quote.Discount,
                quote.Tax,
                quote.Total
            }, "Cotización creada correctamente.");
        }

        public async Task<ServiceResult<object>> UpdateStatusAsync(int id, UpdateQuoteStatusDto dto)
        {
            var quote = await _context.Quotes.FindAsync(id);

            if (quote == null)
                return ServiceResult<object>.Fail("Cotización no encontrada.");

            dto.Status = dto.Status.Trim().ToUpper();

            var allowedStatuses = new[] { "PENDING", "APPROVED", "REJECTED", "CANCELLED" };

            if (!allowedStatuses.Contains(dto.Status))
                return ServiceResult<object>.Fail("Estado no válido.");

            quote.Status = dto.Status;

            await _context.SaveChangesAsync();
            await DashboardHub.NotifyDashboardUpdated(_dashboardHub);

            return ServiceResult<object>.Ok(null!, "Estado actualizado correctamente.");
        }

        public async Task<ServiceResult<bool>> DeleteQuoteAsync(int id)
        {
            var quote = await _context.Quotes.FindAsync(id);

            if (quote == null)
                return ServiceResult<bool>.Fail("Cotización no encontrada.");

            _context.Quotes.Remove(quote);
            await _context.SaveChangesAsync();

            await DashboardHub.NotifyDashboardUpdated(_dashboardHub);

            return ServiceResult<bool>.Ok(true, "Cotización eliminada correctamente.");
        }

        public async Task<ServiceResult<(byte[] FileBytes, string FileName)>> GeneratePdfAsync(int id)
        {
            var quote = await _context.Quotes
                .Include(q => q.Client)
                .Include(q => q.Items)
                .FirstOrDefaultAsync(q => q.Id == id);

            if (quote == null)
                return ServiceResult<(byte[], string)>.Fail("Cotización no encontrada.");

            var company = await _context.CompanySettings.FirstOrDefaultAsync();

            if (company == null)
                return ServiceResult<(byte[], string)>.Fail("Debe configurar los datos de la empresa antes de generar el PDF.");

            var pdfBytes = QuotePdfGenerator.Generate(quote, company);

            return ServiceResult<(byte[], string)>.Ok(
                (pdfBytes, $"{quote.Number}.pdf")
            );
        }
    }
}