import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import type { QuoteDetail } from "../types";

type Company = {
  businessName: string;
  ruc: string;
  address?: string;
  phone?: string;
  email?: string;
  website?: string;
  logoUrl?: string;
};

export const generateQuotePdf = async (
  quote: QuoteDetail,
  company: Company
) => {
  const doc = new jsPDF();

  // 🏢 Empresa
  doc.setFontSize(14);
  doc.text(company.businessName, 14, 15);

  doc.setFontSize(10);
  doc.text(`RUC: ${company.ruc}`, 14, 21);

  if (company.address) doc.text(company.address, 14, 27);
  if (company.phone) doc.text(`Tel: ${company.phone}`, 14, 33);

  // 📄 Título
  doc.setFontSize(16);
  doc.text(`COTIZACIÓN ${quote.number}`, 140, 15);

  // 👤 Cliente
  doc.setFontSize(10);
  doc.text(`Cliente: ${quote.client.fullName}`, 14, 50);
  doc.text(
    `${quote.client.documentType} ${quote.client.documentNumber}`,
    14,
    56
  );

  doc.text(
    `Fecha: ${new Date(quote.issueDate).toLocaleDateString("es-PE")}`,
    14,
    62
  );

  // 📦 Tabla
  autoTable(doc, {
    startY: 70,
    head: [["Producto", "Unidad", "Cant.", "Precio", "Total"]],
    body: quote.items.map((item) => [
      item.name,
      item.unit,
      item.quantity,
      `S/ ${item.price.toFixed(2)}`,
      `S/ ${item.total.toFixed(2)}`,
    ]),
  });

  // eslint-disable-next-line prefer-const, @typescript-eslint/no-explicit-any
  let finalY = (doc as any).lastAutoTable.finalY || 100;

  // 💰 Totales
  doc.text(`Subtotal: S/ ${quote.subtotal.toFixed(2)}`, 140, finalY + 10);
  doc.text(`Descuento: S/ ${quote.discount.toFixed(2)}`, 140, finalY + 16);
  doc.text(`IGV: S/ ${quote.tax.toFixed(2)}`, 140, finalY + 22);
  doc.text(`Total: S/ ${quote.total.toFixed(2)}`, 140, finalY + 30);

  // 📝 Notas
  if (quote.notes) {
    doc.text("Observaciones:", 14, finalY + 45);
    doc.text(quote.notes, 14, finalY + 52);
  }

  doc.save(`Cotizacion-${quote.number}.pdf`);
};