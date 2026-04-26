using System.ComponentModel.DataAnnotations;

namespace Cotizaciones.Api.DTOs.Users
{
    public class ChangePasswordDto
    {
        [Required, MinLength(6)]
        public string Password { get; set; } = null!;
    }
}