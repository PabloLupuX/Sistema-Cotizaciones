using Cotizaciones.Api.Dtos.Company;
using Cotizaciones.Api.Services.Company;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Cotizaciones.Api.Controllers
{
    [Route("api/company-settings")]
    [ApiController]
    [Authorize]
    public class CompanySettingsController : ControllerBase
    {
        private readonly ICompanySettingsService _companySettingsService;

        public CompanySettingsController(ICompanySettingsService companySettingsService)
        {
            _companySettingsService = companySettingsService;
        }

        [HttpGet]
        [Authorize(Policy = "view_config")]
        public async Task<IActionResult> Get()
        {
            var result = await _companySettingsService.GetAsync();
            return Ok(result);
        }

        [HttpPost]
        [Authorize(Policy = "edit_config")]
        public async Task<IActionResult> Create(CreateCompanySettingDto dto)
        {
            var result = await _companySettingsService.CreateAsync(dto);

            if (!result.Success)
                return BadRequest(new { message = result.Message });

            return Ok(new
            {
                message = result.Message,
                data = result.Data
            });
        }

        [HttpPut("{id:int}")]
        [Authorize(Policy = "edit_config")]
        public async Task<IActionResult> Update(int id, UpdateCompanySettingDto dto)
        {
            var result = await _companySettingsService.UpdateAsync(id, dto);

            if (!result.Success)
                return BadRequest(new { message = result.Message });

            return Ok(new
            {
                message = result.Message,
                data = result.Data
            });
        }

        [HttpPost("save")]
        [Authorize(Policy = "edit_config")]
        public async Task<IActionResult> Save(CreateCompanySettingDto dto)
        {
            var result = await _companySettingsService.SaveAsync(dto);

            if (!result.Success)
                return BadRequest(new { message = result.Message });

            return Ok(new
            {
                message = result.Message,
                data = result.Data
            });
        }
    }
}