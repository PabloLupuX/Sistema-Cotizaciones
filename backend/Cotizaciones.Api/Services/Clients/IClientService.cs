using Cotizaciones.Api.Common;
using Cotizaciones.Api.DTOs.Clients;

namespace Cotizaciones.Api.Services.Clients
{
    public interface IClientService
    {
        Task<PagedResult<ClientResponseDto>> GetClientsAsync(ClientQueryDto query);
        Task<ServiceResult<ClientResponseDto>> GetClientByIdAsync(int id);
        Task<ServiceResult<ClientResponseDto>> CreateClientAsync(CreateClientDto dto);
        Task<ServiceResult<ClientResponseDto>> UpdateClientAsync(int id, UpdateClientDto dto);
        Task<ServiceResult<bool>> DeleteClientAsync(int id);
    }
}