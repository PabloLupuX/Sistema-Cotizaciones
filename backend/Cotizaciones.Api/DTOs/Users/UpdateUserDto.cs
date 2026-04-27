using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;

namespace Cotizaciones.Api.DTOs.Users
{
    public class UpdateUserDto
    {
        [Required]
        [JsonPropertyName("username")]
        public string Username { get; set; } = null!;

        [Required]
        [JsonPropertyName("name")]
        public string Name { get; set; } = null!;

        [Required, EmailAddress]
        [JsonPropertyName("email")]
        public string Email { get; set; } = null!;

        [JsonPropertyName("birthDate")]
        public DateTime? BirthDate { get; set; }

        [Required]
        [JsonPropertyName("documentType")]
        public string DocumentType { get; set; } = null!;

        [Required]
        [JsonPropertyName("documentNumber")]
        public string DocumentNumber { get; set; } = null!;

        [JsonPropertyName("isActive")]
        public bool IsActive { get; set; }
        
        [Required]
        [JsonPropertyName("roleId")]
        public int RoleId { get; set; }

        [MinLength(6)]
        [JsonPropertyName("password")]
        public string? Password { get; set; }
    }
}