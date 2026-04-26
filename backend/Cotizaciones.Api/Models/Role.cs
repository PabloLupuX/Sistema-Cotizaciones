namespace Cotizaciones.Api.Models
{
    public class Role
    {
        public int Id { get; set; }

        public string Name { get; set; } = null!;

        public ICollection<User> Users { get; set; } = new List<User>();

        public ICollection<RolePermission> RolePermissions { get; set; } = new List<RolePermission>();
    }
}