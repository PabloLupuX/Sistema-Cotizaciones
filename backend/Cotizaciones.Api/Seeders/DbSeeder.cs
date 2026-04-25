using Cotizaciones.Api.Data;
using Cotizaciones.Api.Models;
using Cotizaciones.Api.Services;
using Microsoft.EntityFrameworkCore;

namespace Cotizaciones.Api.Seeders
{
    public static class DbSeeder
    {
        public static async Task SeedAsync(IServiceProvider serviceProvider)
        {
            using var scope = serviceProvider.CreateScope();

            var context = scope.ServiceProvider.GetRequiredService<AppDbContext>();
            var passwordService = scope.ServiceProvider.GetRequiredService<PasswordService>();

            await context.Database.MigrateAsync();

            var adminExists = await context.Users.AnyAsync(u => u.Username == "admin");

            if (!adminExists)
            {
                var admin = new User
                {
                    Username = "admin",
                    Name = "Pablo Isaac Lupu Garcia",
                    Email = "admin@test.com",
                    BirthDate = new DateTime(1990, 1, 1),
                    DocumentType = "DNI",
                    DocumentNumber = "76440321",
                    RoleId = 1
                };

                admin.PasswordHash = passwordService.HashPassword(admin, "12345678");

                context.Users.Add(admin);
                await context.SaveChangesAsync();
            }
        }
    }
}