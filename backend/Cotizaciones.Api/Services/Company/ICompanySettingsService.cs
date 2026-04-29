using Cotizaciones.Api.Common;
using Cotizaciones.Api.Dtos.Company;

namespace Cotizaciones.Api.Services.Company
{
    public interface ICompanySettingsService
    {
        Task<CompanySettingResponseDto?> GetAsync();
        Task<ServiceResult<CompanySettingResponseDto>> CreateAsync(CreateCompanySettingDto dto);
        Task<ServiceResult<CompanySettingResponseDto>> UpdateAsync(int id, UpdateCompanySettingDto dto);
        Task<ServiceResult<CompanySettingResponseDto>> SaveAsync(CreateCompanySettingDto dto);
    }
}