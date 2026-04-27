using System.ComponentModel.DataAnnotations;

namespace Cotizaciones.Api.DTOs.Users
{
    public class CreateUserDto
    {
        [Required]
        public string Username { get; set; } = null!;

        [Required]
        public string Name { get; set; } = null!;

        [Required, EmailAddress]
        public string Email { get; set; } = null!;

        [Required, MinLength(6)]
        public string Password { get; set; } = null!;

        public DateTime? BirthDate { get; set; }

        [Required]
        public string DocumentType { get; set; } = null!;

        [Required]
        public string DocumentNumber { get; set; } = null!;

        [Required]
        public int RoleId { get; set; }
        public bool IsActive { get; set; } = true;
    }
}