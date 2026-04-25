using System.ComponentModel.DataAnnotations;

namespace Cotizaciones.Api.DTOs.Auth
{
    public class LoginDto
    {
        [Required]
        public string Identifier { get; set; } = null!; // email o username

        [Required]
        public string Password { get; set; } = null!;
    }
}