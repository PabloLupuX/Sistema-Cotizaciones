using QuestPDF.Fluent;
using QuestPDF.Helpers;
using QuestPDF.Infrastructure;
using Cotizaciones.Api.Models;

public static class QuotePdfGenerator
{
    private static readonly string PrimaryBlue = "#1A56A0";
    private static readonly string LightBlue   = "#E8F0FB";
    private static readonly string White        = "#FFFFFF";
    private static readonly string DarkText     = "#1A1A1A";
    private static readonly string MutedText    = "#666666";
    private static readonly string BorderColor  = "#D0D8E8";
    private static readonly string RowAlt       = "#F4F7FC";

    public static byte[] Generate(Quote quote, CompanySetting company)
    {
        QuestPDF.Settings.License = LicenseType.Community;

        return Document.Create(container =>
        {
            container.Page(page =>
            {
                page.Size(PageSizes.A4);
                page.Margin(0);
                page.DefaultTextStyle(x => x.FontFamily("Arial").FontSize(9).FontColor(DarkText));

                // ════════════════════════════════════════════════════════════
                // HEADER
                // Estructura:
                //   [BARRA AZUL SUPERIOR]
                //   [COTIZACIÓN | NRO | NÚMERO]   ← franja full-width
                //   [LOGO | datos empresa (izq)]  [FECHA / VÁLIDO HASTA (der)]
                //   [LÍNEA SEPARADORA]
                // ════════════════════════════════════════════════════════════
                page.Header().Column(hCol =>
                {
                    // 1) Barra decorativa superior
                    hCol.Item().Height(5).Background(PrimaryBlue);

                    // 2) Franja COTIZACIÓN / NRO / NÚMERO — full width
                    hCol.Item()
                        .Background(PrimaryBlue)
                        .Row(titleRow =>
                        {
                            // "COTIZACIÓN" — ocupa el espacio central
                            titleRow.RelativeItem()
                                    .PaddingVertical(8).PaddingLeft(28)
                                    .AlignMiddle()
                                    .Text("COTIZACIÓN")
                                    .FontSize(14).Bold().FontColor(White);

                            // Separador vertical blanco
                            titleRow.ConstantItem(1)
                                    .PaddingVertical(6)
                                    .Background(White);

                            // "NRO" label
                            titleRow.ConstantItem(60)
                                    .Background("#1565C0")
                                    .PaddingVertical(8).PaddingHorizontal(10)
                                    .AlignCenter().AlignMiddle()
                                    .Text("NRO")
                                    .FontSize(8).Bold().FontColor(White);

                            // Separador
                            titleRow.ConstantItem(1)
                                    .PaddingVertical(6)
                                    .Background(White);

                            // Número de cotización
                            titleRow.ConstantItem(120)
                                    .Background("#0D47A1")
                                    .PaddingVertical(8).PaddingHorizontal(10)
                                    .AlignCenter().AlignMiddle()
                                    .Text(quote.Number)
                                    .FontSize(10).Bold().FontColor(White);
                        });

                    // 3) Cuerpo del header: Logo + datos empresa (izq) | Fecha (der)
                    hCol.Item()
                        .PaddingHorizontal(28).PaddingVertical(16)
                        .Row(bodyRow =>
                        {
                            // ── LOGO ─────────────────────────────────────────
                            bodyRow.ConstantItem(88).Column(logoCol =>
                            {
                                logoCol.Item()
                                       .Width(76).Height(76)
                                       .Border(1).BorderColor(BorderColor)
                                       .Background(LightBlue)
                                       .Element(el =>
                                       {
                                           if (!string.IsNullOrEmpty(company.LogoUrl)
                                               && File.Exists(company.LogoUrl))
                                           {
                                               el.AlignCenter().AlignMiddle()
                                                 .Padding(4)
                                                 .Image(company.LogoUrl)
                                                 .FitArea();
                                           }
                                           else
                                           {
                                               el.AlignCenter().AlignMiddle()
                                                 .Text(GetInitials(company.BusinessName))
                                                 .FontSize(24).Bold().FontColor(PrimaryBlue);
                                           }
                                       });
                            });

                            // ── DATOS DE LA EMPRESA (columna izquierda) ───────
                            bodyRow.RelativeItem().PaddingLeft(12).Column(companyCol =>
                            {
                                // Nombre de empresa
                                companyCol.Item()
                                          .Text(company.BusinessName)
                                          .FontSize(12).Bold().FontColor(PrimaryBlue);

                                if (!string.IsNullOrEmpty(company.TradeName))
                                {
                                    companyCol.Item().Height(2);
                                    companyCol.Item()
                                              .Text(company.TradeName)
                                              .FontSize(8).FontColor(MutedText);
                                }

                                companyCol.Item().Height(8);

                                // Campos en una sola columna, compactos
                                CompanyField(companyCol, "RUC",       company.Ruc);
                                CompanyField(companyCol, "CELULAR",   company.Cellphone);
                                CompanyField(companyCol, "CORREO",    company.Email);
                                CompanyField(companyCol, "TELÉFONO",  company.Phone);
                                CompanyField(companyCol, "WEB",       company.Website);
                                var addr = BuildAddress(company);
                                CompanyField(companyCol, "DIRECCIÓN", addr);
                            });

                            // ── FECHA / VÁLIDO HASTA (columna derecha) ────────
                            bodyRow.ConstantItem(160).Column(dateCol =>
                            {
                                dateCol.Item().Height(4);
                                DateField(dateCol, "FECHA",
                                    quote.IssueDate.ToString("dd/MM/yyyy"));
                                dateCol.Item().Height(5);
                                DateField(dateCol, "VÁLIDO HASTA",
                                    quote.ExpirationDate != default
                                        ? quote.ExpirationDate.ToString("dd/MM/yyyy")
                                        : $"{company.QuoteValidDays} días");

                                if (quote.Status != "PENDING")
                                {
                                    dateCol.Item().Height(8);
                                    dateCol.Item()
                                           .Background(StatusColor(quote.Status))
                                           .Padding(5).AlignCenter()
                                           .Text(quote.Status)
                                           .FontSize(9).Bold().FontColor(White);
                                }
                            });
                        });

                    // 4) Línea separadora inferior
                    hCol.Item().PaddingHorizontal(28).Height(1.5f).Background(PrimaryBlue);
                    hCol.Item().Height(8);
                });

                // ════════════════════════════════════════════════════════════
                // CONTENT
                // ════════════════════════════════════════════════════════════
                page.Content().PaddingHorizontal(28).Column(col =>
                {
                    col.Spacing(0);

                    // ── CLIENTE ───────────────────────────────────────────────
                    col.Item().Column(clientSection =>
                    {
                        SectionHeader(clientSection, "CLIENTE");
                        clientSection.Item()
                                     .Border(1).BorderColor(BorderColor)
                                     .Padding(12)
                                     .Row(r =>
                                     {
                                         r.RelativeItem().Column(c =>
                                         {
                                             ClientField(c, "NOMBRE",   quote.Client.FullName);
                                             if (!string.IsNullOrEmpty(quote.Client.DocumentNumber))
                                                 ClientField(c, "NRO DOC", quote.Client.DocumentNumber);
                                             if (!string.IsNullOrEmpty(quote.Client.Address))
                                                 ClientField(c, "DIRECCIÓN", quote.Client.Address);
                                         });
                                         r.ConstantItem(24);
                                         r.RelativeItem().Column(c =>
                                         {
                                             if (!string.IsNullOrEmpty(quote.Client.Phone))
                                                 ClientField(c, "TELÉFONO", quote.Client.Phone);
                                             if (!string.IsNullOrEmpty(quote.Client.Email))
                                                 ClientField(c, "CORREO", quote.Client.Email);
                                         });
                                     });
                    });

                    col.Item().Height(14);

                    // ── DETALLE ───────────────────────────────────────────────
                    col.Item().Column(tableSection =>
                    {
                        SectionHeader(tableSection, "DETALLE");

                        tableSection.Item().Table(table =>
                        {
                            // A4 width = 595pt  |  PaddingHorizontal(28) × 2 = 56pt
                            // Available content width = 539pt
                            // Columns: # (30) | Descripción (255) | Cant. (74) | Precio (90) | Total (90)
                            // Total = 30 + 255 + 74 + 90 + 90 = 539 ✓
                            table.ColumnsDefinition(cols =>
                            {
                                cols.ConstantColumn(30);   // #
                                cols.ConstantColumn(255);  // Descripción
                                cols.ConstantColumn(74);   // Cant.
                                cols.ConstantColumn(90);   // Precio Unit.
                                cols.ConstantColumn(90);   // Total
                            });

                            table.Header(header =>
                            {
                                header.Cell()
                                      .Background(PrimaryBlue)
                                      .PaddingVertical(7).PaddingHorizontal(6).AlignCenter()
                                      .Text("#").FontSize(8).Bold().FontColor(White);

                                header.Cell()
                                      .Background(PrimaryBlue)
                                      .PaddingVertical(7).PaddingLeft(6)
                                      .Text("DESCRIPCIÓN").FontSize(8).Bold().FontColor(White);

                                header.Cell()
                                      .Background(PrimaryBlue)
                                      .PaddingVertical(7).PaddingHorizontal(6).AlignCenter()
                                      .Text("CANT.").FontSize(8).Bold().FontColor(White);

                                header.Cell()
                                      .Background(PrimaryBlue)
                                      .PaddingVertical(7).PaddingHorizontal(6).AlignRight()
                                      .Text("PRECIO UNIT.").FontSize(8).Bold().FontColor(White);

                                header.Cell()
                                      .Background(PrimaryBlue)
                                      .PaddingVertical(7).PaddingHorizontal(6).AlignRight()
                                      .Text("TOTAL").FontSize(8).Bold().FontColor(White);
                            });

                            int idx = 1;
                            foreach (var item in quote.Items)
                            {
                                string bg = idx % 2 == 0 ? RowAlt : White;

                                table.Cell()
                                     .Background(bg).BorderBottom(1).BorderColor(BorderColor)
                                     .PaddingVertical(7).PaddingHorizontal(6).AlignCenter()
                                     .Text(idx.ToString()).FontSize(8.5f).FontColor(MutedText);

                                table.Cell()
                                     .Background(bg).BorderBottom(1).BorderColor(BorderColor)
                                     .PaddingVertical(7).PaddingLeft(6)
                                     .Text(item.Name).FontSize(8.5f).FontColor(DarkText);

                                table.Cell()
                                     .Background(bg).BorderBottom(1).BorderColor(BorderColor)
                                     .PaddingVertical(7).PaddingHorizontal(6).AlignCenter()
                                     .Text(item.Quantity.ToString()).FontSize(8.5f).FontColor(DarkText);

                                table.Cell()
                                     .Background(bg).BorderBottom(1).BorderColor(BorderColor)
                                     .PaddingVertical(7).PaddingHorizontal(6).AlignRight()
                                     .Text($"S/ {item.Price:0.00}").FontSize(8.5f).FontColor(DarkText);

                                table.Cell()
                                     .Background(bg).BorderBottom(1).BorderColor(BorderColor)
                                     .PaddingVertical(7).PaddingHorizontal(6).AlignRight()
                                     .Text($"S/ {item.Total:0.00}").FontSize(8.5f).FontColor(DarkText);

                                idx++;
                            }
                        });
                    });

                    col.Item().Height(14);

                    // ── TOTALS ────────────────────────────────────────────────
                    col.Item().Row(totalsRow =>
                    {
                        totalsRow.RelativeItem().Column(notesCol =>
                        {
                            if (!string.IsNullOrEmpty(quote.Notes))
                            {
                                notesCol.Item().Text("NOTAS").FontSize(8).Bold().FontColor(PrimaryBlue);
                                notesCol.Item().Height(4);
                                notesCol.Item()
                                        .Background(LightBlue).Padding(10)
                                        .Text(quote.Notes).FontSize(8.5f).FontColor(MutedText);
                            }
                        });

                        totalsRow.ConstantItem(20);

                        totalsRow.ConstantItem(230).Column(totalsCol =>
                        {
                            TotalsRow(totalsCol, "SUBTOTAL",  $"S/ {quote.Subtotal:0.00}", false, LightBlue, DarkText);
                            if (quote.Discount > 0)
                                TotalsRow(totalsCol, "DESCUENTO", $"- S/ {quote.Discount:0.00}", false, White, DarkText);
                            TotalsRow(totalsCol, "IGV (18%)", $"S/ {quote.Tax:0.00}",      false, LightBlue, DarkText);
                            TotalsRow(totalsCol, "TOTAL",     $"S/ {quote.Total:0.00}",    true,  PrimaryBlue, White);
                        });
                    });

                    col.Item().Height(20);

                    // ── TERMS ─────────────────────────────────────────────────
                    if (!string.IsNullOrEmpty(company.QuoteTerms))
                    {
                        col.Item().Column(termsCol =>
                        {
                            termsCol.Item().Text("TÉRMINOS Y CONDICIONES")
                                    .FontSize(8).Bold().FontColor(PrimaryBlue);
                            termsCol.Item().Height(4);
                            termsCol.Item()
                                    .Background(RowAlt).Border(1).BorderColor(BorderColor).Padding(10)
                                    .Text(company.QuoteTerms).FontSize(8).FontColor(MutedText);
                        });
                        col.Item().Height(16);
                    }

                    // ── FIRMAS ────────────────────────────────────────────────
                    col.Item().Row(sigRow =>
                    {
                        // Izquierda — cliente
                        sigRow.RelativeItem().Column(c =>
                        {
                            c.Item().Height(44);
                            c.Item()
                             .BorderTop(1).BorderColor(BorderColor).PaddingTop(5)
                             .AlignCenter()
                             .Text("Firma del Cliente")
                             .FontSize(8).FontColor(MutedText);
                        });

                        sigRow.ConstantItem(40);

                        // Derecha — empresa
                        sigRow.RelativeItem().Column(c =>
                        {
                            c.Item().Height(44);
                            c.Item()
                             .BorderTop(1).BorderColor(BorderColor).PaddingTop(5)
                             .Column(sig =>
                             {
                                 sig.Item().AlignCenter()
                                    .Text(company.BusinessName)
                                    .FontSize(8).Bold().FontColor(DarkText);
                                 sig.Item().Height(2);
                                 sig.Item().AlignCenter()
                                    .Text("Autorizado por la empresa")
                                    .FontSize(7.5f).FontColor(MutedText);
                             });
                        });
                    });
                });

                // ════════════════════════════════════════════════════════════
                // FOOTER
                // ════════════════════════════════════════════════════════════
                page.Footer()
                    .Background(PrimaryBlue)
                    .PaddingVertical(10).PaddingHorizontal(28)
                    .Row(footerRow =>
                    {
                        footerRow.RelativeItem().AlignMiddle()
                                 .Text(company.FooterText
                                       ?? $"{company.BusinessName} — Gracias por su preferencia")
                                 .FontSize(8).FontColor(White);

                        footerRow.AutoItem().AlignMiddle().AlignRight()
                                 .Text($"Cotización N° {quote.Number}")
                                 .FontSize(8).Italic().FontColor(White);
                    });
            });
        }).GeneratePdf();
    }

    // ── HELPERS ──────────────────────────────────────────────────────────────

    private static string GetInitials(string name)
    {
        if (string.IsNullOrWhiteSpace(name)) return "?";
        var parts = name.Split(' ', StringSplitOptions.RemoveEmptyEntries);
        return parts.Length >= 2
            ? $"{parts[0][0]}{parts[1][0]}".ToUpper()
            : name.Substring(0, Math.Min(2, name.Length)).ToUpper();
    }

    private static string BuildAddress(CompanySetting company)
    {
        var parts = new List<string>();
        if (!string.IsNullOrEmpty(company.Address))    parts.Add(company.Address);
        if (!string.IsNullOrEmpty(company.Department)) parts.Add(company.Department);
        return string.Join(", ", parts);
    }

    private static string StatusColor(string status) => status switch
    {
        "APPROVED" => "#2E7D32",
        "REJECTED" => "#C62828",
        "EXPIRED"  => "#E65100",
        _          => "#1A56A0"
    };

    private static void SectionHeader(ColumnDescriptor col, string title)
    {
        col.Item()
           .Background(PrimaryBlue)
           .PaddingVertical(6).PaddingHorizontal(10)
           .Text(title).FontSize(10).Bold().FontColor(White);
    }

    // Campos de empresa: label pequeño + valor, espaciado controlado
    private static void CompanyField(ColumnDescriptor col, string label, string? value)
    {
        if (string.IsNullOrEmpty(value)) return;

        col.Item().Row(r =>
        {
            r.ConstantItem(66)
             .Text(label)
             .FontSize(7f).Bold().FontColor(MutedText);

            r.RelativeItem()
             .Text(value)
             .FontSize(7.5f).FontColor(DarkText);
        });

        // Espacio entre campos — suficiente para respirar, no demasiado
        col.Item().Height(4);
    }

    private static void DateField(ColumnDescriptor col, string label, string value)
    {
        col.Item().Row(r =>
        {
            r.ConstantItem(76)
             .Background(LightBlue).Padding(6)
             .AlignMiddle()
             .Text(label).FontSize(7.5f).Bold().FontColor(PrimaryBlue);

            r.RelativeItem()
             .Border(1).BorderColor(BorderColor).Padding(6)
             .AlignMiddle()
             .Text(value).FontSize(8.5f).Bold().FontColor(DarkText);
        });
    }

    private static void ClientField(ColumnDescriptor col, string label, string? value)
    {
        if (string.IsNullOrEmpty(value)) return;
        col.Item().PaddingBottom(5).Row(r =>
        {
            r.ConstantItem(72)
             .Text(label).FontSize(7.5f).Bold().FontColor(MutedText);

            r.RelativeItem()
             .Text(value).FontSize(8.5f).FontColor(DarkText);
        });
    }

    private static void TotalsRow(ColumnDescriptor col, string label, string value,
        bool isTotal, string bgColor, string textColor)
    {
        col.Item().Row(r =>
        {
            var leftText = r.RelativeItem()
                            .Background(bgColor)
                            .PaddingVertical(isTotal ? 9 : 6)
                            .PaddingHorizontal(12)
                            .Text(label)
                            .FontSize(isTotal ? 10 : 8.5f)
                            .FontColor(textColor);
            if (isTotal) leftText.Bold();

            var rightText = r.ConstantItem(110)
                             .Background(bgColor)
                             .PaddingVertical(isTotal ? 9 : 6)
                             .PaddingHorizontal(12)
                             .AlignRight()
                             .Text(value)
                             .FontSize(isTotal ? 10 : 8.5f)
                             .FontColor(textColor);
            if (isTotal) rightText.Bold();
        });
    }
}