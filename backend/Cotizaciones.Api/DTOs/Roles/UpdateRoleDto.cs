using System.ComponentModel.DataAnnotations;

namespace Cotizaciones.Api.DTOs.Roles
{
    public class UpdateRoleDto
    {
        [Required]
        public string Name { get; set; } = null!;

        public List<int> PermissionIds { get; set; } = new();
    }
}