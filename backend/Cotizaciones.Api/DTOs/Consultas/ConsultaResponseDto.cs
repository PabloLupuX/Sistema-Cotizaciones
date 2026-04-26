namespace Cotizaciones.Api.DTOs.Consultas
{
    public class ConsultaResponseDto<T>
    {
        public bool Success { get; set; }
        public string Message { get; set; } = null!;
        public T? Data { get; set; }
    }
}