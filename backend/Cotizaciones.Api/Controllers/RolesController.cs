using Cotizaciones.Api.DTOs.Roles;
using Cotizaciones.Api.Services.Roles;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Cotizaciones.Api.Controllers
{
    [ApiController]
    [Route("api/roles")]
    [Authorize]
    public class RolesController : ControllerBase
    {
        private readonly IRoleService _roleService;

        public RolesController(IRoleService roleService)
        {
            _roleService = roleService;
        }

        [HttpGet]
        [Authorize(Policy = "view_role")]
        public async Task<IActionResult> GetRoles([FromQuery] RoleQueryDto query)
        {
            var result = await _roleService.GetRolesAsync(query);
            return Ok(result);
        }

        [HttpGet("{id:int}")]
        [Authorize(Policy = "view_role")]
        public async Task<IActionResult> GetRole(int id)
        {
            var result = await _roleService.GetRoleByIdAsync(id);

            if (!result.Success)
                return NotFound(new { message = result.Message });

            return Ok(result.Data);
        }

        [HttpPost]
        [Authorize(Policy = "create_role")]
        public async Task<IActionResult> CreateRole(CreateRoleDto dto)
        {
            var result = await _roleService.CreateRoleAsync(dto);

            if (!result.Success)
                return BadRequest(new { message = result.Message });

            return Ok(new
            {
                message = result.Message,
                data = result.Data
            });
        }

        [HttpPut("{id:int}")]
        [Authorize(Policy = "edit_role")]
        public async Task<IActionResult> UpdateRole(int id, UpdateRoleDto dto)
        {
            var result = await _roleService.UpdateRoleAsync(id, dto);

            if (!result.Success)
                return BadRequest(new { message = result.Message });

            return Ok(new { message = result.Message });
        }

        [HttpDelete("{id:int}")]
        [Authorize(Policy = "delete_role")]
        public async Task<IActionResult> DeleteRole(int id)
        {
            var result = await _roleService.DeleteRoleAsync(id);

            if (!result.Success)
                return BadRequest(new { message = result.Message });

            return Ok(new { message = result.Message });
        }

        [HttpGet("permissions")]
        [Authorize(Policy = "view_role")]
        public async Task<IActionResult> GetPermissions()
        {
            var result = await _roleService.GetPermissionsAsync();
            return Ok(result);
        }
    }
}