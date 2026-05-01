using Cotizaciones.Api.Common;
using Cotizaciones.Api.Data;
using Cotizaciones.Api.DTOs.Products;
using Cotizaciones.Api.Mappers;
using Cotizaciones.Api.Models;
using Cotizaciones.Api.Validators.Products;
using Microsoft.EntityFrameworkCore;

namespace Cotizaciones.Api.Services.Products
{
    public class ProductService : IProductService
    {
        private readonly AppDbContext _context;

        public ProductService(AppDbContext context)
        {
            _context = context;
        }

        public async Task<PagedResult<ProductResponseDto>> GetProductsAsync(ProductQueryDto request)
        {
            if (request.Page <= 0) request.Page = 1;
            if (request.PerPage <= 0) request.PerPage = 10;

            var query = _context.Products.AsQueryable();

            if (!string.IsNullOrWhiteSpace(request.Search))
            {
                var search = request.Search.Trim();

                query = query.Where(p =>
                    p.Name.Contains(search) ||
                    (p.Description != null && p.Description.Contains(search)) ||
                    (p.Sku != null && p.Sku.Contains(search))
                );
            }

            if (!string.IsNullOrWhiteSpace(request.Type))
                query = query.Where(p => p.Type == request.Type.Trim());

            if (!string.IsNullOrWhiteSpace(request.Unit))
                query = query.Where(p => p.Unit == request.Unit.Trim());

            if (request.IsActive.HasValue)
                query = query.Where(p => p.IsActive == request.IsActive.Value);

            var total = await query.CountAsync();

            var products = await query
                .OrderByDescending(p => p.Id)
                .Skip((request.Page - 1) * request.PerPage)
                .Take(request.PerPage)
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

            return new PagedResult<ProductResponseDto>
            {
                Data = products,
                Total = total,
                Page = request.Page,
                PerPage = request.PerPage,
                TotalPages = (int)Math.Ceiling(total / (double)request.PerPage)
            };
        }

        public async Task<ServiceResult<ProductResponseDto>> GetProductByIdAsync(int id)
        {
            var product = await _context.Products.FindAsync(id);

            if (product == null)
                return ServiceResult<ProductResponseDto>.Fail("Producto o servicio no encontrado");

            return ServiceResult<ProductResponseDto>.Ok(ProductMapper.ToResponse(product));
        }

        public async Task<ServiceResult<ProductResponseDto>> CreateProductAsync(CreateProductDto dto)
        {
            ProductValidator.Clean(dto);

            var validation = ProductValidator.Validate(
                dto.Type,
                dto.Name,
                dto.Unit,
                dto.BasePrice
            );

            if (validation != null)
                return ServiceResult<ProductResponseDto>.Fail(validation);

            var product = new Product
            {
                Name = dto.Name,
                Description = dto.Description,
                Type = dto.Type,
                Unit = dto.Unit,
                BasePrice = dto.BasePrice,
                Sku = dto.Sku,
                IsActive = true,
                CreatedAt = DateTime.UtcNow
            };

            _context.Products.Add(product);
            await _context.SaveChangesAsync();

            return ServiceResult<ProductResponseDto>.Ok(
                ProductMapper.ToResponse(product),
                "Producto o servicio creado correctamente"
            );
        }

        public async Task<ServiceResult<ProductResponseDto>> UpdateProductAsync(int id, UpdateProductDto dto)
        {
            var product = await _context.Products.FindAsync(id);

            if (product == null)
                return ServiceResult<ProductResponseDto>.Fail("Producto o servicio no encontrado");

            ProductValidator.Clean(dto);

            var validation = ProductValidator.Validate(
                dto.Type,
                dto.Name,
                dto.Unit,
                dto.BasePrice
            );

            if (validation != null)
                return ServiceResult<ProductResponseDto>.Fail(validation);

            product.Name = dto.Name;
            product.Description = dto.Description;
            product.Type = dto.Type;
            product.Unit = dto.Unit;
            product.BasePrice = dto.BasePrice;
            product.Sku = dto.Sku;
            product.IsActive = dto.IsActive;
            product.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();

            return ServiceResult<ProductResponseDto>.Ok(
                ProductMapper.ToResponse(product),
                "Producto o servicio actualizado correctamente"
            );
        }

        public async Task<ServiceResult<bool>> DeleteProductAsync(int id)
        {
            var product = await _context.Products.FindAsync(id);

            if (product == null)
                return ServiceResult<bool>.Fail("Producto o servicio no encontrado");

            _context.Products.Remove(product);
            await _context.SaveChangesAsync();

            return ServiceResult<bool>.Ok(true, "Producto eliminado permanentemente");
        }
        public async Task<ServiceResult<ProductResponseDto>> ToggleActiveAsync(int id)
        {
            var product = await _context.Products.FindAsync(id);

            if (product == null)
                return ServiceResult<ProductResponseDto>.Fail("Producto o servicio no encontrado");

            product.IsActive = !product.IsActive;
            product.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();

            return ServiceResult<ProductResponseDto>.Ok(
                ProductMapper.ToResponse(product),
                product.IsActive
                    ? "Producto activado correctamente"
                    : "Producto desactivado correctamente"
            );
        }
    }
}