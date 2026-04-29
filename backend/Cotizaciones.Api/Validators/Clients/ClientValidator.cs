using Cotizaciones.Api.DTOs.Clients;

namespace Cotizaciones.Api.Validators.Clients
{
    public static class ClientValidator
    {
        public static void Clean(CreateClientDto dto)
        {
            dto.ClientType = dto.ClientType.Trim().ToUpper();
            dto.DocumentType = dto.DocumentType.Trim().ToUpper();
            dto.DocumentNumber = dto.DocumentNumber.Trim();

            dto.FirstName = dto.FirstName?.Trim();
            dto.LastName = dto.LastName?.Trim();
            dto.BusinessName = dto.BusinessName?.Trim();
            dto.TradeName = dto.TradeName?.Trim();
            dto.Phone = dto.Phone?.Trim();
            dto.Email = dto.Email?.Trim();
            dto.Address = dto.Address?.Trim();
        }

        public static void Clean(UpdateClientDto dto)
        {
            dto.ClientType = dto.ClientType.Trim().ToUpper();
            dto.DocumentType = dto.DocumentType.Trim().ToUpper();
            dto.DocumentNumber = dto.DocumentNumber.Trim();

            dto.FirstName = dto.FirstName?.Trim();
            dto.LastName = dto.LastName?.Trim();
            dto.BusinessName = dto.BusinessName?.Trim();
            dto.TradeName = dto.TradeName?.Trim();
            dto.Phone = dto.Phone?.Trim();
            dto.Email = dto.Email?.Trim();
            dto.Address = dto.Address?.Trim();
        }

        public static string? Validate(
            string clientType,
            string documentType,
            string documentNumber,
            string? firstName,
            string? lastName,
            string? businessName
        )
        {
            if (clientType != "PERSON" && clientType != "COMPANY")
                return "El tipo de cliente debe ser PERSON o COMPANY.";

            if (string.IsNullOrWhiteSpace(documentNumber))
                return "El número de documento es obligatorio.";

            if (clientType == "PERSON")
            {
                if (documentType != "DNI" && documentType != "CE")
                    return "Para personas, el tipo de documento debe ser DNI o CE.";

                if (documentType == "DNI" && documentNumber.Length != 8)
                    return "El DNI debe tener 8 dígitos.";

                if (string.IsNullOrWhiteSpace(firstName))
                    return "El nombre es obligatorio para personas.";

                if (string.IsNullOrWhiteSpace(lastName))
                    return "El apellido es obligatorio para personas.";
            }

            if (clientType == "COMPANY")
            {
                if (documentType != "RUC")
                    return "Para empresas, el tipo de documento debe ser RUC.";

                if (documentNumber.Length != 11)
                    return "El RUC debe tener 11 dígitos.";

                if (string.IsNullOrWhiteSpace(businessName))
                    return "La razón social es obligatoria para empresas.";
            }

            return null;
        }
    }
}