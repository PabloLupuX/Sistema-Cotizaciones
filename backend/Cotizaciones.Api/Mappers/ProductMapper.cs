using Cotizaciones.Api.DTOs.Products;
using Cotizaciones.Api.Models;

namespace Cotizaciones.Api.Mappers
{
    public static class ProductMapper
    {
        public static ProductResponseDto ToResponse(Product product)
        {
            return new ProductResponseDto
            {
                Id = product.Id,
                Name = product.Name,
                Description = product.Description,
                Type = product.Type,
                Unit = product.Unit,
                BasePrice = product.BasePrice,
                Sku = product.Sku,
                IsActive = product.IsActive
            };
        }
    }
}