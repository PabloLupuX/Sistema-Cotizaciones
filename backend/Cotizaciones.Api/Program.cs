using Cotizaciones.Api.Data;
using Cotizaciones.Api.Extensions;
using Cotizaciones.Api.Hubs;
using Cotizaciones.Api.Seeders;
using DotNetEnv;
using Microsoft.EntityFrameworkCore;
using QuestPDF.Infrastructure;

Env.Load();

var builder = WebApplication.CreateBuilder(args);

QuestPDF.Settings.License = LicenseType.Community;

builder.Services.AddControllers();
builder.Services.AddOpenApi();
builder.Services.AddSignalR();

builder.Services.AddFrontendCors();
builder.Services.AddApplicationServices(builder.Configuration);
builder.Services.AddJwtAuthentication(builder.Configuration);
builder.Services.AddPermissionPolicies();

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