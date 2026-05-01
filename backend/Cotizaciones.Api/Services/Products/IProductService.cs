using Cotizaciones.Api.Common;
using Cotizaciones.Api.DTOs.Products;

namespace Cotizaciones.Api.Services.Products
{
    public interface IProductService
    {
        Task<PagedResult<ProductResponseDto>> GetProductsAsync(ProductQueryDto query);
        Task<ServiceResult<ProductResponseDto>> GetProductByIdAsync(int id);
        Task<ServiceResult<ProductResponseDto>> CreateProductAsync(CreateProductDto dto);
        Task<ServiceResult<ProductResponseDto>> UpdateProductAsync(int id, UpdateProductDto dto);
        Task<ServiceResult<bool>> DeleteProductAsync(int id);
        Task<ServiceResult<ProductResponseDto>> ToggleActiveAsync(int id);
    }
}