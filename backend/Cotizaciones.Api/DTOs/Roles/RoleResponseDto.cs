namespace Cotizaciones.Api.DTOs.Roles
{
    public class RoleResponseDto
    {
        public int Id { get; set; }
        public string Name { get; set; } = null!;

        public List<PermissionResponseDto> Permissions { get; set; } = new();
    }
}