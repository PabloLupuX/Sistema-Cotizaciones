using Cotizaciones.Api.Data;
using Cotizaciones.Api.DTOs.Products;
using Cotizaciones.Api.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Cotizaciones.Api.Controllers
{
    [ApiController]
    [Route("api/products")]
    [Authorize]
    public class ProductsController : ControllerBase
    {
        private readonly AppDbContext _context;

        public ProductsController(AppDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        [Authorize(Policy = "view_item")]
        public async Task<IActionResult> GetProducts(
            [FromQuery] string? search,
            [FromQuery] string? type,
            [FromQuery] string? unit,
            [FromQuery] bool? isActive,
            [FromQuery] int page = 1,
            [FromQuery] int perPage = 10
        )
        {
            if (page <= 0) page = 1;
            if (perPage <= 0) perPage = 10;

            var query = _context.Products.AsQueryable();

            if (!string.IsNullOrWhiteSpace(search))
            {
                query = query.Where(p =>
                    p.Name.Contains(search) ||
                    (p.Description != null && p.Description.Contains(search)) ||
                    (p.Sku != null && p.Sku.Contains(search))
                );
            }

            if (!string.IsNullOrWhiteSpace(type))
                query = query.Where(p => p.Type == type);

            if (!string.IsNullOrWhiteSpace(unit))
                query = query.Where(p => p.Unit == unit);

            if (isActive.HasValue)
                query = query.Where(p => p.IsActive == isActive.Value);

            var total = await query.CountAsync();

            var products = await query
                .OrderByDescending(p => p.Id)
                .Skip((page - 1) * perPage)
                .Take(perPage)
                .Select(p => new ProductResponseDto
                {
                    Id = p.Id,
                    Name = p.Name,
                    Description = p.Description,
                    Type = p.Type,
                    Unit = p.Unit,
                    BasePrice = p.BasePrice,
                    Sku = p.Sku,
                    IsActive = p.IsActive
                })
                .ToListAsync();

            return Ok(new
            {
                total,
                page,
                perPage,
                totalPages = (int)Math.Ceiling(total / (double)perPage),
                data = products
            });
        }

        [HttpGet("{id}")]
        [Authorize(Policy = "view_item")]
        public async Task<IActionResult> GetProduct(int id)
        {
            var product = await _context.Products
                .Where(p => p.Id == id)
                .Select(p => new ProductResponseDto
                {
                    Id = p.Id,
                    Name = p.Name,
                    Description = p.Description,
                    Type = p.Type,
                    Unit = p.Unit,
                    BasePrice = p.BasePrice,
                    Sku = p.Sku,
                    IsActive = p.IsActive
                })
                .FirstOrDefaultAsync();

            if (product == null)
                return NotFound(new { message = "Producto o servicio no encontrado" });

            return Ok(product);
        }

        [HttpPost]
        [Authorize(Policy = "create_item")]
        public async Task<IActionResult> CreateProduct(CreateProductDto dto)
        {
            if (dto.Type != "Product" && dto.Type != "Service")
            {
                return BadRequest(new { message = "El tipo debe ser Product o Service" });
            }

            var product = new Product
            {
                Name = dto.Name.Trim(),
                Description = dto.Description?.Trim(),
                Type = dto.Type,
                Unit = dto.Unit.Trim(),
                BasePrice = dto.BasePrice,
                Sku = dto.Sku?.Trim(),
                IsActive = true,
                CreatedAt = DateTime.UtcNow
            };

            _context.Products.Add(product);
            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Producto o servicio creado correctamente",
                product
            });
        }

        [HttpPut("{id}")]
        [Authorize(Policy = "edit_item")]
        public async Task<IActionResult> UpdateProduct(int id, UpdateProductDto dto)
        {
            if (dto.Type != "Product" && dto.Type != "Service")
            {
                return BadRequest(new { message = "El tipo debe ser Product o Service" });
            }

            var product = await _context.Products.FindAsync(id);

            if (product == null)
                return NotFound(new { message = "Producto o servicio no encontrado" });

            product.Name = dto.Name.Trim();
            product.Description = dto.Description?.Trim();
            product.Type = dto.Type;
            product.Unit = dto.Unit.Trim();
            product.BasePrice = dto.BasePrice;
            product.Sku = dto.Sku?.Trim();
            product.IsActive = dto.IsActive;
            product.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Producto o servicio actualizado correctamente",
                product
            });
        }

        [HttpDelete("{id}")]
        [Authorize(Policy = "delete_item")]
        public async Task<IActionResult> DeleteProduct(int id)
        {
            var product = await _context.Products.FindAsync(id);

            if (product == null)
                return NotFound(new { message = "Producto o servicio no encontrado" });

            product.IsActive = false;
            product.UpdatedAt = DateTime.Now;

            await _context.SaveChangesAsync();

            return Ok(new { message = "Producto o servicio desactivado correctamente" });
        }
    }
}