using Cotizaciones.Api.Common;

namespace Cotizaciones.Api.Services.Consultas
{
    public interface IConsultaDocumentoService
    {
        Task<ServiceResult<object>> ConsultarDniAsync(string dni);
        Task<ServiceResult<object>> ConsultarRucAsync(string ruc);
    }
}