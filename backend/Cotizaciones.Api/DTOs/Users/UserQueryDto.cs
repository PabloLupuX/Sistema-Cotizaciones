namespace Cotizaciones.Api.DTOs.Users
{
    public class UserQueryDto
    {
        public string? Search { get; set; }
        public int? RoleId { get; set; }
        public string? DocumentType { get; set; }
        public string? SortBy { get; set; } = "id";
        public string? SortDirection { get; set; } = "desc";
        public int Page { get; set; } = 1;
        public int PerPage { get; set; } = 10;
    }
}