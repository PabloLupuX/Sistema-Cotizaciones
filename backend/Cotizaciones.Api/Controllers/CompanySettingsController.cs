using Cotizaciones.Api.Data;
using Cotizaciones.Api.Dtos.Company;
using Cotizaciones.Api.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Cotizaciones.Api.Controllers
{
    [Route("api/company-settings")]
    [ApiController]
    [Authorize]
    public class CompanySettingsController : ControllerBase
    {
        private readonly AppDbContext _context;

        public CompanySettingsController(AppDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        [Authorize(Policy = "view_config")]
        public async Task<ActionResult<CompanySettingResponseDto?>> Get()
        {
            var setting = await _context.CompanySettings
                .AsNoTracking()
                .FirstOrDefaultAsync();

            if (setting == null)
                return Ok(null);

            return Ok(ToResponse(setting));
        }

        [HttpPost]
        [Authorize(Policy = "edit_config")]
        public async Task<IActionResult> Create(CreateCompanySettingDto dto)
        {
            var exists = await _context.CompanySettings.AnyAsync();

            if (exists)
                return BadRequest(new { message = "Ya existe una configuración de empresa. Usa actualizar." });

            var setting = new CompanySetting();

            ApplyValues(setting, dto);

            _context.CompanySettings.Add(setting);
            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Configuración creada correctamente",
                data = ToResponse(setting)
            });
        }

        [HttpPut("{id:int}")]
        [Authorize(Policy = "edit_config")]
        public async Task<IActionResult> Update(int id, UpdateCompanySettingDto dto)
        {
            if (id != dto.Id)
                return BadRequest(new { message = "El ID enviado no coincide." });

            var setting = await _context.CompanySettings.FindAsync(id);

            if (setting == null)
                return NotFound(new { message = "Configuración no encontrada." });

            ApplyValues(setting, dto);

            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Configuración actualizada correctamente",
                data = ToResponse(setting)
            });
        }

        [HttpPost("save")]
        [Authorize(Policy = "edit_config")]
        public async Task<IActionResult> Save(CreateCompanySettingDto dto)
        {
            var setting = await _context.CompanySettings.FirstOrDefaultAsync();

            if (setting == null)
            {
                setting = new CompanySetting();
                _context.CompanySettings.Add(setting);
            }

            ApplyValues(setting, dto);

            await _context.SaveChangesAsync();

            return Ok(new
            {
                message = "Configuración guardada correctamente",
                data = ToResponse(setting)
            });
        }

        private static void ApplyValues(CompanySetting setting, CreateCompanySettingDto dto)
        {
            setting.Ruc = dto.Ruc.Trim();
            setting.BusinessName = dto.BusinessName.Trim();
            setting.TradeName = string.IsNullOrWhiteSpace(dto.TradeName) ? null : dto.TradeName.Trim();
            setting.Address = string.IsNullOrWhiteSpace(dto.Address) ? null : dto.Address.Trim();
            setting.Department = string.IsNullOrWhiteSpace(dto.Department) ? null : dto.Department.Trim();
            setting.Province = string.IsNullOrWhiteSpace(dto.Province) ? null : dto.Province.Trim();
            setting.District = string.IsNullOrWhiteSpace(dto.District) ? null : dto.District.Trim();
            setting.Phone = string.IsNullOrWhiteSpace(dto.Phone) ? null : dto.Phone.Trim();

            setting.Cellphone = string.IsNullOrWhiteSpace(dto.Cellphone)
                ? null
                : dto.Cellphone.Trim();

            setting.Email = string.IsNullOrWhiteSpace(dto.Email) ? null : dto.Email.Trim();

            setting.Website = string.IsNullOrWhiteSpace(dto.Website)
                ? null
                : dto.Website.Trim();

            setting.QuoteValidDays = dto.QuoteValidDays <= 0 ? 7 : dto.QuoteValidDays;

            setting.QuoteTerms = string.IsNullOrWhiteSpace(dto.QuoteTerms)
                ? GetDefaultQuoteTerms()
                : dto.QuoteTerms.Trim();

            setting.FooterText = string.IsNullOrWhiteSpace(dto.FooterText)
                ? GetDefaultFooterText()
                : dto.FooterText.Trim();

            setting.LogoUrl = string.IsNullOrWhiteSpace(dto.LogoUrl)
                ? null
                : dto.LogoUrl.Trim();

            setting.UpdatedAt = DateTime.UtcNow;
        }

        private static void ApplyValues(CompanySetting setting, UpdateCompanySettingDto dto)
        {
            setting.Ruc = dto.Ruc.Trim();
            setting.BusinessName = dto.BusinessName.Trim();
            setting.TradeName = string.IsNullOrWhiteSpace(dto.TradeName) ? null : dto.TradeName.Trim();
            setting.Address = string.IsNullOrWhiteSpace(dto.Address) ? null : dto.Address.Trim();
            setting.Department = string.IsNullOrWhiteSpace(dto.Department) ? null : dto.Department.Trim();
            setting.Province = string.IsNullOrWhiteSpace(dto.Province) ? null : dto.Province.Trim();
            setting.District = string.IsNullOrWhiteSpace(dto.District) ? null : dto.District.Trim();
            setting.Phone = string.IsNullOrWhiteSpace(dto.Phone) ? null : dto.Phone.Trim();

            setting.Cellphone = string.IsNullOrWhiteSpace(dto.Cellphone)
                ? null
                : dto.Cellphone.Trim();

            setting.Email = string.IsNullOrWhiteSpace(dto.Email) ? null : dto.Email.Trim();

            setting.Website = string.IsNullOrWhiteSpace(dto.Website)
                ? null
                : dto.Website.Trim();

            setting.QuoteValidDays = dto.QuoteValidDays <= 0 ? 7 : dto.QuoteValidDays;

            setting.QuoteTerms = string.IsNullOrWhiteSpace(dto.QuoteTerms)
                ? GetDefaultQuoteTerms()
                : dto.QuoteTerms.Trim();

            setting.FooterText = string.IsNullOrWhiteSpace(dto.FooterText)
                ? GetDefaultFooterText()
                : dto.FooterText.Trim();

            setting.LogoUrl = string.IsNullOrWhiteSpace(dto.LogoUrl)
                ? null
                : dto.LogoUrl.Trim();

            setting.UpdatedAt = DateTime.UtcNow;
        }

        private static string GetDefaultQuoteTerms()
        {
            return "La presente cotización tiene una validez según el plazo indicado. Los precios están expresados en moneda declarada e incluyen los impuestos correspondientes, salvo indicación contraria. La entrega del producto o servicio se realizará previa coordinación y confirmación de disponibilidad. Cualquier modificación en cantidades, alcance o condiciones podrá generar una actualización de la cotización.";
        }

        private static string GetDefaultFooterText()
        {
            return "Gracias por confiar en nosotros. Para mayor información o confirmación de esta cotización, puede comunicarse con nuestros canales de atención.";
        }

        private static CompanySettingResponseDto ToResponse(CompanySetting setting)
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