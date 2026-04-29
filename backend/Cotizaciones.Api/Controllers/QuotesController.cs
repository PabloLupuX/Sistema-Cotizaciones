using Cotizaciones.Api.Data;
using Cotizaciones.Api.DTOs.Quotes;
using Cotizaciones.Api.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Cotizaciones.Api.Hubs;
using Microsoft.AspNetCore.SignalR;

namespace Cotizaciones.Api.Controllers
{
    [ApiController]
    [Route("api/quotes")]
    [Authorize]
    public class QuotesController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly IHubContext<DashboardHub> _dashboardHub;

        public QuotesController(
            AppDbContext context,
            IHubContext<DashboardHub> dashboardHub
        )
        {
            _context = context;
            _dashboardHub = dashboardHub;
        }

        [HttpGet]
        [Authorize(Policy = "view_quote")]
        public async Task<IActionResult> GetQuotes(
            [FromQuery] string? search,
            [FromQuery] string? status,
            [FromQuery] int page = 1,
            [FromQuery] int perPage = 10
        )
        {
            if (page <= 0) page = 1;
            if (perPage <= 0) perPage = 10;

            var query = _context.Quotes
                .Include(q => q.Client)
                .AsQueryable();

            if (!string.IsNullOrWhiteSpace(status))
            {
                status = status.Trim().ToUpper();
                query = query.Where(q => q.Status == status);
            }

            if (!string.IsNullOrWhiteSpace(search))
            {
                search = search.Trim().ToLower();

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
                .Skip((page - 1) * perPage)
                .Take(perPage)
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

            return Ok(new
            {
                data,
                total,
                page,
                perPage,
                totalPages = (int)Math.Ceiling(total / (double)perPage)
            });
        }

        [HttpGet("{id}")]
        [Authorize(Policy = "view_quote")]
        public async Task<IActionResult> GetQuote(int id)
        {
            var quote = await _context.Quotes
                .Include(q => q.Client)
                .Include(q => q.Items)
                    .ThenInclude(i => i.Product)
                .FirstOrDefaultAsync(q => q.Id == id);

            if (quote == null)
                return NotFound(new { message = "Cotización no encontrada." });

            return Ok(new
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
            });
        }

        [HttpPost]
        [Authorize(Policy = "create_quote")]
        public async Task<IActionResult> CreateQuote(CreateQuoteDto dto)
        {
            var client = await _context.Clients.FindAsync(dto.ClientId);

            if (client == null)
                return BadRequest(new { message = "Cliente no válido." });

            if (dto.Items == null || dto.Items.Count == 0)
                return BadRequest(new { message = "Debe agregar al menos un producto o servicio." });

            if (dto.Discount < 0)
                return BadRequest(new { message = "El descuento no puede ser negativo." });

            decimal subtotal = 0;
            var items = new List<QuoteItem>();

            foreach (var item in dto.Items)
            {
                if (item.Quantity <= 0)
                    return BadRequest(new { message = "La cantidad debe ser mayor a 0." });

                if (item.Price < 0)
                    return BadRequest(new { message = "El precio no puede ser negativo." });

                var product = await _context.Products.FindAsync(item.ProductId);

                if (product == null)
                    return BadRequest(new { message = "Uno de los productos o servicios no existe." });

                if (!product.IsActive)
                    return BadRequest(new { message = $"El producto o servicio '{product.Name}' está inactivo." });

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
                return BadRequest(new { message = "El descuento no puede ser mayor al subtotal." });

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
            return Ok(new
            {
                message = "Cotización creada correctamente.",
                data = new
                {
                    quote.Id,
                    quote.Number,
                    quote.Status,
                    quote.Subtotal,
                    quote.Discount,
                    quote.Tax,
                    quote.Total
                }
            });
        }

        [HttpPatch("{id}/status")]
        [Authorize(Policy = "edit_quote")]

        public async Task<IActionResult> UpdateStatus(int id, [FromBody] UpdateQuoteStatusDto dto)
        {
            var quote = await _context.Quotes.FindAsync(id);

            if (quote == null)
                return NotFound(new { message = "Cotización no encontrada." });

            dto.Status = dto.Status.Trim().ToUpper();

            var allowedStatuses = new[] { "PENDING", "APPROVED", "REJECTED", "CANCELLED" };

            if (!allowedStatuses.Contains(dto.Status))
                return BadRequest(new { message = "Estado no válido." });

            quote.Status = dto.Status;

            await _context.SaveChangesAsync();

            await DashboardHub.NotifyDashboardUpdated(_dashboardHub);

            return Ok(new { message = "Estado actualizado correctamente." });
        }

        [HttpDelete("{id}")]
        [Authorize(Policy = "delete_quote")]

        public async Task<IActionResult> DeleteQuote(int id)
        {
            var quote = await _context.Quotes.FindAsync(id);

            if (quote == null)
                return NotFound(new { message = "Cotización no encontrada." });

            _context.Quotes.Remove(quote);
            await _context.SaveChangesAsync();

            await DashboardHub.NotifyDashboardUpdated(_dashboardHub);

            return Ok(new { message = "Cotización eliminada correctamente." });
        }
        [HttpGet("{id}/pdf")]
        [Authorize(Policy = "view_quote")]
        public async Task<IActionResult> DownloadPdf(int id)
        {
            var quote = await _context.Quotes
                .Include(q => q.Client)
                .Include(q => q.Items)
                .FirstOrDefaultAsync(q => q.Id == id);

            if (quote == null)
                return NotFound(new { message = "Cotización no encontrada." });

            var company = await _context.CompanySettings.FirstOrDefaultAsync();

            if (company == null)
                return BadRequest(new { message = "Debe configurar los datos de la empresa antes de generar el PDF." });

            var pdfBytes = QuotePdfGenerator.Generate(quote, company);

            return File(pdfBytes, "application/pdf", $"{quote.Number}.pdf");
        }
    }
}