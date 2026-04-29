namespace Cotizaciones.Api.Extensions
{
    public static class AuthorizationExtensions
    {
        public static IServiceCollection AddPermissionPolicies(this IServiceCollection services)
        {
            services.AddAuthorization(options =>
            {
                var permissions = new[]
                {
                    "view_user", "create_user", "edit_user", "delete_user",
                    "view_client", "create_client", "edit_client", "delete_client",
                    "view_item", "create_item", "edit_item", "delete_item",
                    "view_quote", "create_quote", "edit_quote", "delete_quote",
                    "view_role", "create_role", "edit_role", "delete_role",
                    "view_config", "edit_config"
                };

                foreach (var permission in permissions)
                {
                    options.AddPolicy(permission, policy =>
                        policy.RequireClaim("permission", permission));
                }
            });

            return services;
        }
    }
}