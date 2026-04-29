using Cotizaciones.Api.DTOs.Products;

namespace Cotizaciones.Api.Validators.Products
{
    public static class ProductValidator
    {
        public static void Clean(CreateProductDto dto)
        {
            dto.Name = dto.Name.Trim();
            dto.Description = dto.Description?.Trim();
            dto.Type = dto.Type.Trim();
            dto.Unit = dto.Unit.Trim();
            dto.Sku = dto.Sku?.Trim();
        }

        public static void Clean(UpdateProductDto dto)
        {
            dto.Name = dto.Name.Trim();
            dto.Description = dto.Description?.Trim();
            dto.Type = dto.Type.Trim();
            dto.Unit = dto.Unit.Trim();
            dto.Sku = dto.Sku?.Trim();
        }

        public static string? Validate(string type, string name, string unit, decimal basePrice)
        {
            if (type != "Product" && type != "Service")
                return "El tipo debe ser Product o Service";

            if (string.IsNullOrWhiteSpace(name))
                return "El nombre es obligatorio";

            if (string.IsNullOrWhiteSpace(unit))
                return "La unidad es obligatoria";

            if (basePrice < 0)
                return "El precio base no puede ser negativo";

            return null;
        }
    }
}