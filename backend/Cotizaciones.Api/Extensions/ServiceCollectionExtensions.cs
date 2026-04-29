using Cotizaciones.Api.Data;
using Cotizaciones.Api.Services;
using Cotizaciones.Api.Services.Auth;
using Cotizaciones.Api.Services.Clients;
using Cotizaciones.Api.Services.Company;
using Cotizaciones.Api.Services.Consultas;
using Cotizaciones.Api.Services.Dashboard;
using Cotizaciones.Api.Services.Products;
using Cotizaciones.Api.Services.Quotes;
using Cotizaciones.Api.Services.Roles;
using Cotizaciones.Api.Services.Tokens;
using Cotizaciones.Api.Services.Users;
using Microsoft.EntityFrameworkCore;

namespace Cotizaciones.Api.Extensions
{
    public static class ServiceCollectionExtensions
    {
        public static IServiceCollection AddApplicationServices(
            this IServiceCollection services,
            IConfiguration configuration)
        {
            services.AddDbContext<AppDbContext>(options =>
                options.UseNpgsql(configuration.GetConnectionString("DefaultConnection")));

            services.AddHttpClient();
            services.AddScoped<PasswordService>();

            services.AddScoped<IAuthService, AuthService>();
            services.AddScoped<IJwtService, JwtService>();
            services.AddScoped<IClientService, ClientService>();
            services.AddScoped<IConsultaDocumentoService, ConsultaDocumentoService>();
            services.AddScoped<IProductService, ProductService>();
            services.AddScoped<IDashboardService, DashboardService>();
            services.AddScoped<IQuoteService, QuoteService>();
            services.AddScoped<IRoleService, RoleService>();
            services.AddScoped<IUserService, UserService>();
            services.AddScoped<ICompanySettingsService, CompanySettingsService>();

            return services;
        }

        public static IServiceCollection AddFrontendCors(this IServiceCollection services)
        {
            services.AddCors(options =>
            {
                options.AddPolicy("AllowFrontend", policy =>
                {
                    policy
                        .WithOrigins("http://localhost:5173")
                        .AllowAnyHeader()
                        .AllowAnyMethod()
                        .AllowCredentials();
                });
            });

            return services;
        }
    }
}