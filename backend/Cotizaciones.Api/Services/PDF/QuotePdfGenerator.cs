using QuestPDF.Fluent;
using QuestPDF.Helpers;
using QuestPDF.Infrastructure;
using Cotizaciones.Api.Models;

public static class QuotePdfGenerator
{
    // ── PALETA EXECUTIVE BLUE ────────────────────────────────────────────────
    private static readonly string AccentBlue    = "#2563EB"; // acento principal (azul claro)
    private static readonly string AccentLight   = "#EFF6FF"; // fondo suave azul
    private static readonly string AccentBorder  = "#BFDBFE"; // borde azul claro
    private static readonly string AccentStrip   = "#2563EB"; // barra lateral / footer
    private static readonly string DarkText      = "#111827"; // texto principal
    private static readonly string MutedText     = "#6B7280"; // texto secundario
    private static readonly string LabelText     = "#9CA3AF"; // etiquetas pequeñas
    private static readonly string White         = "#FFFFFF";
    private static readonly string RowAlt        = "#F9FAFB"; // fila alterna
    private static readonly string BorderGray    = "#E5E7EB"; // bordes neutros
    private static readonly string SectionLine   = "#F3F4F6"; // líneas internas

    private static readonly HttpClient _httpClient = new();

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
                // ════════════════════════════════════════════════════════════
                page.Header().Column(hCol =>
                {
                    // ── Franja lateral izquierda simulada como barra superior ──
                    // En QuestPDF no hay layout de columna lateral en header,
                    // así que usamos una barra superior delgada de acento.
                    hCol.Item().Height(11).Background(AccentBlue);

                    // ── Cuerpo del header: Logo+Empresa (izq) | N° cotización (der) ──
                    hCol.Item()
                        .Background(White)
                        .PaddingHorizontal(28).PaddingTop(20).PaddingBottom(16)
                        .Row(headerRow =>
                        {
                            // LOGO
                            headerRow.ConstantItem(80).Column(logoCol =>
                            {
                                logoCol.Item()
                                    .Width(70).Height(70)
                                    .Border(1).BorderColor(AccentBorder)
                                    .Background(AccentLight)
                                    .Element(el =>
                                    {
                                        byte[]? logoBytes = null;
                                        if (!string.IsNullOrEmpty(company.LogoUrl))
                                        {
                                            if (File.Exists(company.LogoUrl))
                                                logoBytes = File.ReadAllBytes(company.LogoUrl);
                                            else if (Uri.TryCreate(company.LogoUrl, UriKind.Absolute, out var uri)
                                                     && (uri.Scheme == Uri.UriSchemeHttp || uri.Scheme == Uri.UriSchemeHttps))
                                            {
                                                try { logoBytes = _httpClient.GetByteArrayAsync(company.LogoUrl).GetAwaiter().GetResult(); }
                                                catch { logoBytes = null; }
                                            }
                                        }

                                        if (logoBytes != null)
                                            el.AlignCenter().AlignMiddle().Padding(4).Image(logoBytes).FitArea();
                                        else
                                            el.AlignCenter().AlignMiddle()
                                              .Text(GetInitials(company.BusinessName))
                                              .FontSize(20).Bold().FontColor(AccentBlue);
                                    });
                            });

                            // DATOS DE EMPRESA
                            headerRow.RelativeItem().PaddingLeft(10).Column(companyCol =>
                            {
                                companyCol.Item()
                                          .Text(company.BusinessName)
                                          .FontSize(15).Bold().FontColor(DarkText);

                                if (!string.IsNullOrEmpty(company.TradeName))
                                {
                                    companyCol.Item().Height(2);
                                    companyCol.Item().Text(company.TradeName)
                                              .FontSize(8).FontColor(MutedText);
                                }

                                companyCol.Item().Height(6);

                                // Campos en una sola columna, compactos
                                CompanyField(companyCol, "RUC",       company.Ruc);
                                CompanyField(companyCol, "CELULAR",   company.Cellphone);
                                CompanyField(companyCol, "CORREO",    company.Email);
                                CompanyField(companyCol, "TELÉFONO",  company.Phone);
                                CompanyField(companyCol, "WEB",       company.Website);
                                var addr = BuildAddress(company);
                                CompanyField(companyCol, "DIRECCIÓN", addr);
                            });

                            // N° COTIZACIÓN + FECHAS (derecha)
                            headerRow.ConstantItem(170).Column(numCol =>
                            {
                                // Label pequeño
                                numCol.Item().AlignRight()
                                      .Text("COTIZACIÓN")
                                      .FontSize(8).FontColor(LabelText)
                                      .LetterSpacing(0.08f);

                                numCol.Item().Height(2);

                                // Número grande en azul
                                numCol.Item().AlignRight()
                                      .Text(quote.Number)
                                      .FontSize(22).Bold().FontColor(AccentBlue);

                                numCol.Item().Height(6);

                                // Fechas como pares compactos
                                numCol.Item().Height(8);

                                numCol.Item().Row(dateRow =>
                                {
                                    dateRow.RelativeItem();

                                    dateRow.ConstantItem(80).Column(c =>
                                        DateBox(c, "EMISIÓN",
                                            quote.IssueDate.ToString("dd/MM/yyyy")));

                                    dateRow.ConstantItem(6);

                                    dateRow.ConstantItem(80).Column(c =>
                                        DateBox(c, "VÁLIDO HASTA",
                                            quote.ExpirationDate != default
                                                ? quote.ExpirationDate.ToString("dd/MM/yyyy")
                                                : $"{company.QuoteValidDays} días"));
                                });

                                // Badge de estado (solo si no es PENDING)
                                if (quote.Status != "PENDING")
                                {
                                    numCol.Item().Height(8);
                                    numCol.Item().AlignRight()
                                           .Background(StatusColor(quote.Status))
                                           .Padding(5)
                                           .Text(quote.Status)
                                           .FontSize(8.5f).Bold().FontColor(White);
                                }
                            });
                        });

                    // ── Separador con acento azul ──
                    hCol.Item().PaddingHorizontal(28)
                        .Row(sepRow =>
                        {
                            // Línea gruesa azul a la izquierda (simula el acento lateral)
                            sepRow.ConstantItem(3).Height(2).Background(AccentBlue);
                            sepRow.RelativeItem().Height(2).Background(BorderGray);
                        });

                    hCol.Item().Height(10);
                });

                // ════════════════════════════════════════════════════════════
                // CONTENT
                // ════════════════════════════════════════════════════════════
                page.Content().PaddingHorizontal(28).Column(col =>
                {
                    col.Spacing(0);

                    // ── CLIENTE ───────────────────────────────────────────────
                    col.Item().Column(clientSec =>
                    {
                        // Título de sección con acento lateral
                        SectionHeader(clientSec, "CLIENTE");

                        clientSec.Item()
                                 .Background(RowAlt)
                                 .Border(1).BorderColor(BorderGray)
                                 .BorderLeft(3).BorderColor(AccentBlue)
                                 .Padding(12)
                                 .Row(r =>
                                 {
                                     r.RelativeItem().Column(c =>
                                     {
                                         ClientField(c, "NOMBRE", quote.Client.FullName);

                                            c.Item().Height(4);

                                         if (!string.IsNullOrEmpty(quote.Client.DocumentNumber))
                                             ClientField(c, "NRO DOC",   quote.Client.DocumentNumber);
                                         if (!string.IsNullOrEmpty(quote.Client.Address))
                                             ClientField(c, "DIRECCIÓN", quote.Client.Address);
                                     });

                                     r.ConstantItem(20);

                                     r.RelativeItem().Column(c =>
                                     {
                                         if (!string.IsNullOrEmpty(quote.Client.Phone))
                                             ClientField(c, "TELÉFONO", quote.Client.Phone);
                                         if (!string.IsNullOrEmpty(quote.Client.Email))
                                             ClientField(c, "CORREO",   quote.Client.Email);
                                     });
                                 });
                    });

                    col.Item().Height(16);

                    // ── DETALLE ───────────────────────────────────────────────
                    col.Item().Column(tableSec =>
                    {
                        SectionHeader(tableSec, "DETALLE");

                        tableSec.Item().Table(table =>
                        {
                            // A4 = 595pt | Margin(28×2) = 56pt → 539pt disponibles
                            // # (28) | Descripción (257) | Cant. (64) | Precio (95) | Total (95)
                            // = 539 ✓
                            table.ColumnsDefinition(cols =>
                            {
                                cols.ConstantColumn(28);   // #
                                cols.ConstantColumn(257);  // Descripción
                                cols.ConstantColumn(64);   // Cant.
                                cols.ConstantColumn(95);   // Precio Unit.
                                cols.ConstantColumn(95);   // Total
                            });

                            // Encabezado
                            table.Header(header =>
                            {
                                header.Cell()
                                      .Background(AccentBlue)
                                      .PaddingVertical(8).PaddingHorizontal(8).AlignCenter()
                                      .Text("#").FontSize(8).Bold().FontColor(White).LetterSpacing(0.04f);

                                header.Cell()
                                      .Background(AccentBlue)
                                      .PaddingVertical(8).PaddingHorizontal(8)
                                      .Text("DESCRIPCIÓN").FontSize(8).Bold().FontColor(White).LetterSpacing(0.04f);

                                header.Cell()
                                      .Background(AccentBlue)
                                      .PaddingVertical(8).PaddingHorizontal(8).AlignCenter()
                                      .Text("CANT.").FontSize(8).Bold().FontColor(White).LetterSpacing(0.04f);

                                header.Cell()
                                      .Background(AccentBlue)
                                      .PaddingVertical(8).PaddingHorizontal(8).AlignRight()
                                      .Text("PRECIO UNIT.").FontSize(8).Bold().FontColor(White).LetterSpacing(0.04f);

                                header.Cell()
                                      .Background(AccentBlue)
                                      .PaddingVertical(8).PaddingHorizontal(8).AlignRight()
                                      .Text("TOTAL").FontSize(8).Bold().FontColor(White).LetterSpacing(0.04f);
                            });

                            int idx = 1;
                            foreach (var item in quote.Items)
                            {
                                string bg = idx % 2 == 0 ? RowAlt : White;

                                // #
                                table.Cell()
                                     .Background(bg).BorderBottom(1).BorderColor(SectionLine)
                                     .PaddingVertical(8).PaddingHorizontal(6).AlignCenter()
                                     .Text(idx.ToString()).FontSize(8.5f).FontColor(LabelText);

                                // Descripción
                                table.Cell()
                                     .Background(bg).BorderBottom(1).BorderColor(SectionLine)
                                     .PaddingVertical(8).PaddingLeft(6)
                                     .Text(item.Name).FontSize(8.5f).FontColor(DarkText);

                                // Cantidad
                                table.Cell()
                                     .Background(bg).BorderBottom(1).BorderColor(SectionLine)
                                     .PaddingVertical(8).PaddingHorizontal(6).AlignCenter()
                                     .Text(item.Quantity.ToString()).FontSize(8.5f).FontColor(DarkText);

                                // Precio
                                table.Cell()
                                     .Background(bg).BorderBottom(1).BorderColor(SectionLine)
                                     .PaddingVertical(8).PaddingHorizontal(6).AlignRight()
                                     .Text($"S/ {item.Price:0.00}").FontSize(8.5f).FontColor(MutedText);

                                // Total
                                table.Cell()
                                     .Background(bg).BorderBottom(1).BorderColor(SectionLine)
                                     .PaddingVertical(8).PaddingHorizontal(6).AlignRight()
                                     .Text($"S/ {item.Total:0.00}").FontSize(8.5f).Bold().FontColor(DarkText);

                                idx++;
                            }
                        });
                    });

                    col.Item().Height(18);

                    // ── TOTALES + NOTAS ────────────────────────────────────────
                    col.Item().Row(totalsRow =>
                    {
                        // NOTAS (izquierda)
                        totalsRow.RelativeItem().Column(notesCol =>
                        {
                            if (!string.IsNullOrEmpty(quote.Notes))
                            {
                                SectionHeader(notesCol, "NOTAS");
                                notesCol.Item()
                                        .Background(RowAlt)
                                        .Border(1).BorderColor(BorderGray)
                                        .Padding(10)
                                        .Text(quote.Notes).FontSize(8.5f).FontColor(MutedText);
                            }
                        });

                        totalsRow.ConstantItem(22);

                        // TOTALES (derecha) — tabla bordeada con fondo
                        totalsRow.ConstantItem(210).Column(totalsCol =>
                        {
                            // Caja con borde
                            totalsCol.Item()
                                     .Border(1).BorderColor(BorderGray)
                                     .Column(innerCol =>
                                     {
                                         TotalsRow(innerCol, "SUBTOTAL",
                                             $"S/ {quote.Subtotal:0.00}", false);

                                         if (quote.Discount > 0)
                                             TotalsRow(innerCol, "DESCUENTO",
                                                 $"– S/ {quote.Discount:0.00}", false, isDiscount: true);

                                         TotalsRow(innerCol, "IGV (18%)",
                                             $"S/ {quote.Tax:0.00}", false);

                                         // Fila TOTAL con fondo azul
                                         innerCol.Item()
                                                 .Background(AccentBlue)
                                                 .Row(r =>
                                                 {
                                                     r.RelativeItem()
                                                      .PaddingVertical(11).PaddingHorizontal(14)
                                                      .Text("TOTAL")
                                                      .FontSize(13).Bold().FontColor(White);

                                                     r.AutoItem()
                                                      .PaddingVertical(11).PaddingHorizontal(14)
                                                      .AlignRight()
                                                      .Text($"S/ {quote.Total:0.00}")
                                                      .FontSize(13).Bold().FontColor(White);
                                                 });
                                     });
                        });
                    });

                    col.Item().Height(22);

                    // ── TÉRMINOS Y CONDICIONES ────────────────────────────────
                    if (!string.IsNullOrEmpty(company.QuoteTerms))
                    {
                        col.Item().Column(termsCol =>
                        {
                            SectionHeader(termsCol, "TÉRMINOS Y CONDICIONES");
                            termsCol.Item()
                                    .Background(RowAlt).Border(1).BorderColor(BorderGray).Padding(10)
                                    .Text(company.QuoteTerms).FontSize(8).FontColor(MutedText);
                        });
                        col.Item().Height(18);
                    }

                    // ── FIRMAS ────────────────────────────────────────────────
                    col.Item().Row(sigRow =>
                    {
                        // Cliente
                        sigRow.RelativeItem().Column(c =>
                        {
                            c.Item().Height(40);
                            c.Item()
                             .BorderTop(1).BorderColor(BorderGray).PaddingTop(6)
                             .AlignCenter()
                             .Text("FIRMA DEL CLIENTE")
                             .FontSize(7.5f).FontColor(LabelText)
                             .LetterSpacing(0.06f);
                        });

                        sigRow.ConstantItem(40);

                        // Empresa
                        sigRow.RelativeItem().Column(c =>
                        {
                            c.Item().Height(40);
                            c.Item()
                             .BorderTop(1).BorderColor(BorderGray).PaddingTop(6)
                             .Column(sig =>
                             {
                                 sig.Item().AlignCenter()
                                    .Text(company.BusinessName.ToUpper())
                                    .FontSize(7.5f).Bold().FontColor(DarkText)
                                    .LetterSpacing(0.06f);
                                 sig.Item().Height(2);
                                 sig.Item().AlignCenter()
                                    .Text("AUTORIZADO POR LA EMPRESA")
                                    .FontSize(7f).FontColor(LabelText)
                                    .LetterSpacing(0.04f);
                             });
                        });
                    });
                });

                // ════════════════════════════════════════════════════════════
                // FOOTER
                // ════════════════════════════════════════════════════════════
                page.Footer()
                    .Background(AccentStrip)
                    .PaddingVertical(11).PaddingHorizontal(28)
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
        "APPROVED" => "#16A34A",
        "REJECTED" => "#DC2626",
        "EXPIRED"  => "#EA580C",
        _          => AccentBlue
    };

    /// <summary>Título de sección con barra lateral azul + texto uppercase</summary>
    private static void SectionHeader(ColumnDescriptor col, string title)
    {
        col.Item()
           .PaddingBottom(6)
           .Row(r =>
           {
               // Barra lateral de acento
               r.ConstantItem(3).Background(AccentBlue);
               r.ConstantItem(8);
               r.RelativeItem().AlignMiddle()
                .Text(title)
                .FontSize(8.5f).Bold().FontColor("#374151")
                .LetterSpacing(0.08f);
           });
    }

    /// <summary>Campo de empresa: label gris + valor</summary>
    private static void CompanyField(ColumnDescriptor col, string label, string? value)
    {
        if (string.IsNullOrEmpty(value)) return;

        col.Item().Row(r =>
        {
            r.ConstantItem(62)
             .Text(label)
             .FontSize(7f).Bold().FontColor(LabelText)
             .LetterSpacing(0.06f);

            r.RelativeItem()
             .Text(value)
             .FontSize(7.5f).FontColor(DarkText);
        });

        col.Item().Height(3);
    }

    /// <summary>Par de fecha inline (label muted + valor bold)</summary>
    private static void DatePairRow(ColumnDescriptor col, string label, string value)
    {
        col.Item().AlignRight().Row(r =>
        {
            r.AutoItem()
             .Text($"{label}  ")
             .FontSize(7.5f).FontColor(LabelText);

            r.AutoItem()
             .Text(value)
             .FontSize(8.5f).Bold().FontColor(DarkText);
        });
    }

    /// <summary>Campo de cliente: label gris small + valor</summary>
    private static void ClientField(ColumnDescriptor col, string label, string? value)
    {
        if (string.IsNullOrEmpty(value)) return;
        col.Item().PaddingBottom(4).Row(r =>
        {
            r.ConstantItem(70)
             .Text(label).FontSize(7.5f).Bold().FontColor(LabelText)
             .LetterSpacing(0.05f);

            r.RelativeItem()
             .Text(value).FontSize(8.5f).FontColor(DarkText);
        });
    }

    /// <summary>Fila de totales (subtotal / IGV)</summary>
    private static void TotalsRow(ColumnDescriptor col, string label, string value,
        bool isTotal, bool isDiscount = false)
    {
        col.Item()
           .BorderBottom(1).BorderColor(SectionLine)
           .Row(r =>
           {
               r.RelativeItem()
                .Background(RowAlt)
                .PaddingVertical(7).PaddingHorizontal(14)
                .Text(label)
                .FontSize(8.5f).FontColor(MutedText);

               r.ConstantItem(105)
                .PaddingVertical(7).PaddingHorizontal(14)
                .AlignRight()
                .Text(value)
                .FontSize(8.5f)
                .FontColor(isDiscount ? "#111827" : DarkText);
           });
    }
    private static void DateBox(ColumnDescriptor col, string label, string value)
{
    col.Item()
       .Border(1).BorderColor(AccentBorder)
       .Background(AccentLight)
       .Column(inner =>
       {
           inner.Item()
                .PaddingTop(4)
                .AlignCenter()
                .Text(label)
                .FontSize(7).Bold().FontColor(LabelText)
                .LetterSpacing(0.05f);

           inner.Item()
                .PaddingBottom(6)
                .AlignCenter()
                .Text(value)
                .FontSize(9).Bold().FontColor(DarkText);
       });
}
}