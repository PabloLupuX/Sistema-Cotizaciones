using QuestPDF.Fluent;
using QuestPDF.Helpers;
using QuestPDF.Infrastructure;
using Cotizaciones.Api.Models;

public static class QuotePdfGenerator
{
    public static byte[] Generate(Quote quote, CompanySetting company)
    {
        return Document.Create(container =>
        {
            container.Page(page =>
            {
                page.Margin(30);

                page.Header().Text(company.BusinessName).FontSize(18).Bold();

                page.Content().Column(col =>
                {
                    col.Spacing(10);

                    col.Item().Text($"RUC: {company.Ruc}");
                    col.Item().Text($"Cliente: {quote.Client.FullName}");
                    col.Item().Text($"Fecha: {quote.IssueDate:dd/MM/yyyy}");

                    col.Item().Table(table =>
                    {
                        table.ColumnsDefinition(columns =>
                        {
                            columns.RelativeColumn();
                            columns.ConstantColumn(50);
                            columns.ConstantColumn(70);
                            columns.ConstantColumn(70);
                        });

                        table.Header(header =>
                        {
                            header.Cell().Text("Producto");
                            header.Cell().Text("Cant.");
                            header.Cell().Text("Precio");
                            header.Cell().Text("Total");
                        });

                        foreach (var item in quote.Items)
                        {
                            table.Cell().Text(item.Name);
                            table.Cell().Text(item.Quantity.ToString());
                            table.Cell().Text(item.Price.ToString("0.00"));
                            table.Cell().Text(item.Total.ToString("0.00"));
                        }
                    });

                    col.Item().AlignRight().Text($"Total: S/ {quote.Total:0.00}").Bold();
                });

                page.Footer()
                    .AlignCenter()
                    .Text(company.FooterText ?? "");
            });
        }).GeneratePdf();
    }
}