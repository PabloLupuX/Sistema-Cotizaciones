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

            var adminExists = await context.Users.AnyAsync(u => u.Id == 1);

            if (!adminExists)
            {
                var admin = new User
                {
                    Username = "admin",
                    Name = "Pablo Isaac Lupu Garcia",
                    Email = "pablolupux@gmail.com",
                    BirthDate = new DateTime(1990, 1, 1, 0, 0, 0, DateTimeKind.Utc),
                    DocumentType = "DNI",
                    DocumentNumber = "76440321",
                    RoleId = 1
                };

                admin.PasswordHash = passwordService.HashPassword(admin, "12345678");

                context.Users.Add(admin);
                await context.SaveChangesAsync();
            }
            // Karin user
            var karinExists = await context.Users.AnyAsync(u => u.Id == 2);
            if (!karinExists)
            {
                var karin = new User
                {
                    Username = "KCHOZOSA27",
                    Name = "Karin Hair Chozo Santamaria",
                    Email = "karinsntmr@gmail.com",
                    BirthDate = new DateTime(2003, 6, 27, 0, 0, 0, DateTimeKind.Utc),
                    DocumentType = "DNI",
                    DocumentNumber = "77424596",
                    RoleId = 1
                };
                karin.PasswordHash = passwordService.HashPassword(karin, "12345678");
                context.Users.Add(karin);
                await context.SaveChangesAsync();
            }
        }
    }
}