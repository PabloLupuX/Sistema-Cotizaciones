using Microsoft.EntityFrameworkCore;
using Cotizaciones.Api.Models;

namespace Cotizaciones.Api.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options)
            : base(options)
        {
        }

        public DbSet<Client> Clients { get; set; }
        public DbSet<User> Users { get; set; }
        public DbSet<Role> Roles { get; set; }
        public DbSet<Permission> Permissions { get; set; }
        public DbSet<RolePermission> RolePermissions { get; set; }
        public DbSet<Product> Products { get; set; }
        public DbSet<Quote> Quotes { get; set; }
        public DbSet<QuoteItem> QuoteItems { get; set; }

        public DbSet<CompanySetting> CompanySettings { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            modelBuilder.Entity<Quote>()
                .HasMany(q => q.Items)
                .WithOne(i => i.Quote)
                .HasForeignKey(i => i.QuoteId)
                .OnDelete(DeleteBehavior.Cascade);

            modelBuilder.Entity<Client>(entity =>
            {
                entity.HasIndex(c => new { c.DocumentType, c.DocumentNumber })
                    .IsUnique();

                entity.Property(c => c.ClientType)
                    .IsRequired()
                    .HasMaxLength(20);

                entity.Property(c => c.DocumentType)
                    .IsRequired()
                    .HasMaxLength(20);

                entity.Property(c => c.DocumentNumber)
                    .IsRequired()
                    .HasMaxLength(20);

                entity.Property(c => c.FirstName)
                    .HasMaxLength(100);

                entity.Property(c => c.LastName)
                    .HasMaxLength(100);

                entity.Property(c => c.BusinessName)
                    .HasMaxLength(200);

                entity.Property(c => c.TradeName)
                    .HasMaxLength(150);

                entity.Property(c => c.Phone)
                    .HasMaxLength(20);

                entity.Property(c => c.Email)
                    .HasMaxLength(150);

                entity.Property(c => c.Address)
                    .HasMaxLength(250);

                entity.Ignore(c => c.FullName);
            });


            modelBuilder.Entity<RolePermission>()
                .HasKey(rp => new { rp.RoleId, rp.PermissionId });

            modelBuilder.Entity<RolePermission>()
                .HasOne(rp => rp.Role)
                .WithMany(r => r.RolePermissions)
                .HasForeignKey(rp => rp.RoleId);

            modelBuilder.Entity<RolePermission>()
                .HasOne(rp => rp.Permission)
                .WithMany(p => p.RolePermissions)
                .HasForeignKey(rp => rp.PermissionId);

            modelBuilder.Entity<Role>().HasData(
                new Role { Id = 1, Name = "ADMIN" },
                new Role { Id = 2, Name = "SECRETARIO" }
            );

            modelBuilder.Entity<Permission>().HasData(
                // USERS
                new Permission { Id = 1, Name = "view_user" },
                new Permission { Id = 2, Name = "create_user" },
                new Permission { Id = 3, Name = "edit_user" },
                new Permission { Id = 4, Name = "delete_user" },

                // CLIENTS
                new Permission { Id = 5, Name = "view_client" },
                new Permission { Id = 6, Name = "create_client" },
                new Permission { Id = 7, Name = "edit_client" },
                new Permission { Id = 8, Name = "delete_client" },

                // ITEMS
                new Permission { Id = 9, Name = "view_item" },
                new Permission { Id = 10, Name = "create_item" },
                new Permission { Id = 11, Name = "edit_item" },
                new Permission { Id = 12, Name = "delete_item" },

                // QUOTES
                new Permission { Id = 13, Name = "view_quote" },
                new Permission { Id = 14, Name = "create_quote" },
                new Permission { Id = 15, Name = "edit_quote" },
                new Permission { Id = 16, Name = "delete_quote" },

                // ROLES
                new Permission { Id = 21, Name = "view_role" },
                new Permission { Id = 22, Name = "create_role" },
                new Permission { Id = 23, Name = "edit_role" },
                new Permission { Id = 24, Name = "delete_role" },

                // REPORTS
                new Permission { Id = 25, Name = "view_report" },

                // CONFIG
                new Permission { Id = 26, Name = "view_config" },
                new Permission { Id = 27, Name = "edit_config" }
            );

            modelBuilder.Entity<RolePermission>().HasData(
                // ADMIN → TODOS
                new RolePermission { RoleId = 1, PermissionId = 1 },
                new RolePermission { RoleId = 1, PermissionId = 2 },
                new RolePermission { RoleId = 1, PermissionId = 3 },
                new RolePermission { RoleId = 1, PermissionId = 4 },
                new RolePermission { RoleId = 1, PermissionId = 5 },
                new RolePermission { RoleId = 1, PermissionId = 6 },
                new RolePermission { RoleId = 1, PermissionId = 7 },
                new RolePermission { RoleId = 1, PermissionId = 8 },
                new RolePermission { RoleId = 1, PermissionId = 9 },
                new RolePermission { RoleId = 1, PermissionId = 10 },
                new RolePermission { RoleId = 1, PermissionId = 11 },
                new RolePermission { RoleId = 1, PermissionId = 12 },
                new RolePermission { RoleId = 1, PermissionId = 13 },
                new RolePermission { RoleId = 1, PermissionId = 14 },
                new RolePermission { RoleId = 1, PermissionId = 15 },
                new RolePermission { RoleId = 1, PermissionId = 16 },
                new RolePermission { RoleId = 1, PermissionId = 21 },
                new RolePermission { RoleId = 1, PermissionId = 22 },
                new RolePermission { RoleId = 1, PermissionId = 23 },
                new RolePermission { RoleId = 1, PermissionId = 24 },
                new RolePermission { RoleId = 1, PermissionId = 25 },
                new RolePermission { RoleId = 1, PermissionId = 26 },
                new RolePermission { RoleId = 1, PermissionId = 27 },

                // SECRETARIO
                new RolePermission { RoleId = 2, PermissionId = 5 },
                new RolePermission { RoleId = 2, PermissionId = 13 },
                new RolePermission { RoleId = 2, PermissionId = 14 },
                new RolePermission { RoleId = 2, PermissionId = 15 }
            );
        }
    }
}