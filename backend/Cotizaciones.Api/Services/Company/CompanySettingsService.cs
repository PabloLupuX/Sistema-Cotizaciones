using Cotizaciones.Api.Common;
using Cotizaciones.Api.Data;
using Cotizaciones.Api.Dtos.Company;
using Cotizaciones.Api.Mappers;
using Cotizaciones.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace Cotizaciones.Api.Services.Company
{
    public class CompanySettingsService : ICompanySettingsService
    {
        private readonly AppDbContext _context;

        public CompanySettingsService(AppDbContext context)
        {
            _context = context;
        }

        public async Task<CompanySettingResponseDto?> GetAsync()
        {
            var setting = await _context.CompanySettings
                .AsNoTracking()
                .FirstOrDefaultAsync();

            return setting == null
                ? null
                : CompanySettingMapper.ToResponse(setting);
        }

        public async Task<ServiceResult<CompanySettingResponseDto>> CreateAsync(CreateCompanySettingDto dto)
        {
            var exists = await _context.CompanySettings.AnyAsync();

            if (exists)
                return ServiceResult<CompanySettingResponseDto>.Fail("Ya existe una configuración de empresa. Usa actualizar.");

            var setting = new CompanySetting();

            ApplyValues(setting, dto);

            _context.CompanySettings.Add(setting);
            await _context.SaveChangesAsync();

            return ServiceResult<CompanySettingResponseDto>.Ok(
                CompanySettingMapper.ToResponse(setting),
                "Configuración creada correctamente"
            );
        }

        public async Task<ServiceResult<CompanySettingResponseDto>> UpdateAsync(int id, UpdateCompanySettingDto dto)
        {
            if (id != dto.Id)
                return ServiceResult<CompanySettingResponseDto>.Fail("El ID enviado no coincide.");

            var setting = await _context.CompanySettings.FindAsync(id);

            if (setting == null)
                return ServiceResult<CompanySettingResponseDto>.Fail("Configuración no encontrada.");

            ApplyValues(setting, dto);

            await _context.SaveChangesAsync();

            return ServiceResult<CompanySettingResponseDto>.Ok(
                CompanySettingMapper.ToResponse(setting),
                "Configuración actualizada correctamente"
            );
        }

        public async Task<ServiceResult<CompanySettingResponseDto>> SaveAsync(CreateCompanySettingDto dto)
        {
            var setting = await _context.CompanySettings.FirstOrDefaultAsync();

            if (setting == null)
            {
                setting = new CompanySetting();
                _context.CompanySettings.Add(setting);
            }

            ApplyValues(setting, dto);

            await _context.SaveChangesAsync();

            return ServiceResult<CompanySettingResponseDto>.Ok(
                CompanySettingMapper.ToResponse(setting),
                "Configuración guardada correctamente"
            );
        }

        private static void ApplyValues(CompanySetting setting, CreateCompanySettingDto dto)
        {
            setting.Ruc = dto.Ruc.Trim();
            setting.BusinessName = dto.BusinessName.Trim();
            setting.TradeName = Clean(dto.TradeName);
            setting.Address = Clean(dto.Address);
            setting.Department = Clean(dto.Department);
            setting.Province = Clean(dto.Province);
            setting.District = Clean(dto.District);
            setting.Phone = Clean(dto.Phone);
            setting.Cellphone = Clean(dto.Cellphone);
            setting.Email = Clean(dto.Email);
            setting.Website = Clean(dto.Website);
            setting.LogoUrl = Clean(dto.LogoUrl);
            setting.QuoteValidDays = dto.QuoteValidDays <= 0 ? 7 : dto.QuoteValidDays;
            setting.QuoteTerms = string.IsNullOrWhiteSpace(dto.QuoteTerms)
                ? GetDefaultQuoteTerms()
                : dto.QuoteTerms.Trim();
            setting.FooterText = string.IsNullOrWhiteSpace(dto.FooterText)
                ? GetDefaultFooterText()
                : dto.FooterText.Trim();
            setting.UpdatedAt = DateTime.UtcNow;
        }

        private static void ApplyValues(CompanySetting setting, UpdateCompanySettingDto dto)
        {
            setting.Ruc = dto.Ruc.Trim();
            setting.BusinessName = dto.BusinessName.Trim();
            setting.TradeName = Clean(dto.TradeName);
            setting.Address = Clean(dto.Address);
            setting.Department = Clean(dto.Department);
            setting.Province = Clean(dto.Province);
            setting.District = Clean(dto.District);
            setting.Phone = Clean(dto.Phone);
            setting.Cellphone = Clean(dto.Cellphone);
            setting.Email = Clean(dto.Email);
            setting.Website = Clean(dto.Website);
            setting.LogoUrl = Clean(dto.LogoUrl);
            setting.QuoteValidDays = dto.QuoteValidDays <= 0 ? 7 : dto.QuoteValidDays;
            setting.QuoteTerms = string.IsNullOrWhiteSpace(dto.QuoteTerms)
                ? GetDefaultQuoteTerms()
                : dto.QuoteTerms.Trim();
            setting.FooterText = string.IsNullOrWhiteSpace(dto.FooterText)
                ? GetDefaultFooterText()
                : dto.FooterText.Trim();
            setting.UpdatedAt = DateTime.UtcNow;
        }

        private static string? Clean(string? value)
        {
            return string.IsNullOrWhiteSpace(value)
                ? null
                : value.Trim();
        }

        private static string GetDefaultQuoteTerms()
        {
            return "La presente cotización tiene una validez según el plazo indicado. Los precios están expresados en moneda declarada e incluyen los impuestos correspondientes, salvo indicación contraria. La entrega del producto o servicio se realizará previa coordinación y confirmación de disponibilidad. Cualquier modificación en cantidades, alcance o condiciones podrá generar una actualización de la cotización.";
        }

        private static string GetDefaultFooterText()
        {
            return "Gracias por confiar en nosotros. Para mayor información o confirmación de esta cotización, puede comunicarse con nuestros canales de atención.";
        }
    }
}