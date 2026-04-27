namespace Cotizaciones.Api.Models
{
    public class User
    {
        public int Id { get; set; }

        public string Username { get; set; } = null!;
        public string Name { get; set; } = null!;
        public string Email { get; set; } = null!;
        public string PasswordHash { get; set; } = null!;

        public DateTime? BirthDate { get; set; }

        public string DocumentType { get; set; } = null!;
        public string DocumentNumber { get; set; } = null!;

        public int RoleId { get; set; }
        public Role Role { get; set; } = null!;
        public bool IsActive { get; set; } = true;
    }
}