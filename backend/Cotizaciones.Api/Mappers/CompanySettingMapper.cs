using Cotizaciones.Api.Dtos.Company;
using Cotizaciones.Api.Models;

namespace Cotizaciones.Api.Mappers
{
    public static class CompanySettingMapper
    {
        public static CompanySettingResponseDto ToResponse(CompanySetting setting)
        {
            return new CompanySettingResponseDto
            {
                Id = setting.Id,
                Ruc = setting.Ruc,
                BusinessName = setting.BusinessName,
                TradeName = setting.TradeName,
                Address = setting.Address,
                Department = setting.Department,
                Province = setting.Province,
                District = setting.District,
                Phone = setting.Phone,
                Cellphone = setting.Cellphone,
                Email = setting.Email,
                Website = setting.Website,
                QuoteValidDays = setting.QuoteValidDays,
                QuoteTerms = setting.QuoteTerms,
                FooterText = setting.FooterText,
                LogoUrl = setting.LogoUrl,
                UpdatedAt = setting.UpdatedAt
            };
        }
    }
}