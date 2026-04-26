using Microsoft.AspNetCore.Identity;
using Cotizaciones.Api.Models;

namespace Cotizaciones.Api.Services
{
    public class PasswordService
    {
        private readonly PasswordHasher<User> _hasher = new();

        public string HashPassword(User user, string password)
        {
            return _hasher.HashPassword(user, password);
        }

        public bool VerifyPassword(User user, string password, string hash)
        {
            var result = _hasher.VerifyHashedPassword(user, hash, password);

            return result == PasswordVerificationResult.Success ||
                   result == PasswordVerificationResult.SuccessRehashNeeded;
        }
    }
}