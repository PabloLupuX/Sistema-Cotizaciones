using Cotizaciones.Api.DTOs.Clients;
using Cotizaciones.Api.Models;

namespace Cotizaciones.Api.Mappers
{
    public static class ClientMapper
    {
        public static ClientResponseDto ToResponse(Client client)
        {
            return new ClientResponseDto
            {
                Id = client.Id,
                ClientType = client.ClientType,
                DocumentType = client.DocumentType,
                DocumentNumber = client.DocumentNumber,
                FirstName = client.FirstName,
                LastName = client.LastName,
                BusinessName = client.BusinessName,
                TradeName = client.TradeName,
                Phone = client.Phone,
                Email = client.Email,
                Address = client.Address,
                CreatedAt = client.CreatedAt,
                FullName = client.FullName
            };
        }
    }
}