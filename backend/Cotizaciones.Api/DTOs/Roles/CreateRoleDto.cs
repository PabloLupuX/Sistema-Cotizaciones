using System.ComponentModel.DataAnnotations;

namespace Cotizaciones.Api.DTOs.Roles
{
    public class CreateRoleDto
    {
        [Required]
        public string Name { get; set; } = null!;

        public List<int> PermissionIds { get; set; } = new();
    }
}