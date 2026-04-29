using DotNetEnv;
using Cotizaciones.Api.Data;
using Cotizaciones.Api.Services;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using System.Text;
using Cotizaciones.Api.Hubs;
using Cotizaciones.Api.Seeders;

Env.Load();

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddCors(options =>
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

builder.Services.AddControllers();
builder.Services.AddOpenApi();

builder.Services.AddSignalR();

builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseNpgsql(builder.Configuration.GetConnectionString("DefaultConnection")));

builder.Services.AddHttpClient();
builder.Services.AddScoped<PasswordService>();

builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,

            ValidIssuer = builder.Configuration["Jwt:Issuer"],
            ValidAudience = builder.Configuration["Jwt:Audience"],
            IssuerSigningKey = new SymmetricSecurityKey(
                Encoding.UTF8.GetBytes(builder.Configuration["Jwt:Key"]!)
            )
        };

        options.Events = new JwtBearerEvents
        {
            OnMessageReceived = context =>
            {
                var accessToken = context.Request.Query["access_token"];
                var path = context.HttpContext.Request.Path;

                if (!string.IsNullOrEmpty(accessToken) &&
     (
         path.StartsWithSegments("/hubs/presence") ||
         path.StartsWithSegments("/hubs/dashboard")
     ))
                {
                    context.Token = accessToken;
                }

                return Task.CompletedTask;
            },

            OnForbidden = async context =>
            {
                context.Response.StatusCode = StatusCodes.Status403Forbidden;
                context.Response.ContentType = "application/json";

                await context.Response.WriteAsJsonAsync(new
                {
                    message = "No tienes permisos para realizar esta acción."
                });
            },

            OnChallenge = async context =>
            {
                context.HandleResponse();

                context.Response.StatusCode = StatusCodes.Status401Unauthorized;
                context.Response.ContentType = "application/json";

                await context.Response.WriteAsJsonAsync(new
                {
                    message = "No estás autenticado. Inicia sesión nuevamente."
                });
            }
        };
    });

builder.Services.AddAuthorization(options =>
{
    // USERS
    options.AddPolicy("view_user", policy =>
        policy.RequireClaim("permission", "view_user"));

    options.AddPolicy("create_user", policy =>
        policy.RequireClaim("permission", "create_user"));

    options.AddPolicy("edit_user", policy =>
        policy.RequireClaim("permission", "edit_user"));

    options.AddPolicy("delete_user", policy =>
        policy.RequireClaim("permission", "delete_user"));


    // CLIENTS
    options.AddPolicy("view_client", policy =>
        policy.RequireClaim("permission", "view_client"));

    options.AddPolicy("create_client", policy =>
        policy.RequireClaim("permission", "create_client"));

    options.AddPolicy("edit_client", policy =>
        policy.RequireClaim("permission", "edit_client"));

    options.AddPolicy("delete_client", policy =>
        policy.RequireClaim("permission", "delete_client"));


    // ITEMS / PRODUCTS
    options.AddPolicy("view_item", policy =>
        policy.RequireClaim("permission", "view_item"));

    options.AddPolicy("create_item", policy =>
        policy.RequireClaim("permission", "create_item"));

    options.AddPolicy("edit_item", policy =>
        policy.RequireClaim("permission", "edit_item"));

    options.AddPolicy("delete_item", policy =>
        policy.RequireClaim("permission", "delete_item"));


    // QUOTES
    options.AddPolicy("view_quote", policy =>
        policy.RequireClaim("permission", "view_quote"));

    options.AddPolicy("create_quote", policy =>
        policy.RequireClaim("permission", "create_quote"));

    options.AddPolicy("edit_quote", policy =>
        policy.RequireClaim("permission", "edit_quote"));

    options.AddPolicy("delete_quote", policy =>
        policy.RequireClaim("permission", "delete_quote"));


    // ROLES
    options.AddPolicy("view_role", policy =>
        policy.RequireClaim("permission", "view_role"));

    options.AddPolicy("create_role", policy =>
        policy.RequireClaim("permission", "create_role"));

    options.AddPolicy("edit_role", policy =>
        policy.RequireClaim("permission", "edit_role"));

    options.AddPolicy("delete_role", policy =>
        policy.RequireClaim("permission", "delete_role"));


    // REPORTS
    options.AddPolicy("view_report", policy =>
        policy.RequireClaim("permission", "view_report"));


    // CONFIG
    options.AddPolicy("view_config", policy =>
        policy.RequireClaim("permission", "view_config"));

    options.AddPolicy("edit_config", policy =>
        policy.RequireClaim("permission", "edit_config"));
});

var app = builder.Build();

using (var scope = app.Services.CreateScope())
{
    var context = scope.ServiceProvider.GetRequiredService<AppDbContext>();

    await context.Database.MigrateAsync();
}

await DbSeeder.SeedAsync(app.Services);

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.UseHttpsRedirection();

app.UseCors("AllowFrontend");

app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();
app.MapHub<UserPresenceHub>("/hubs/presence");
app.MapHub<DashboardHub>("/hubs/dashboard");

app.Run();