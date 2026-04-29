using Cotizaciones.Api.Common;
using Cotizaciones.Api.DTOs.Quotes;

namespace Cotizaciones.Api.Services.Quotes
{
    public interface IQuoteService
    {
        Task<object> GetQuotesAsync(QuoteQueryDto query);
        Task<ServiceResult<object>> GetQuoteByIdAsync(int id);
        Task<ServiceResult<object>> CreateQuoteAsync(CreateQuoteDto dto);
        Task<ServiceResult<object>> UpdateStatusAsync(int id, UpdateQuoteStatusDto dto);
        Task<ServiceResult<bool>> DeleteQuoteAsync(int id);
        Task<ServiceResult<(byte[] FileBytes, string FileName)>> GeneratePdfAsync(int id);
    }
}