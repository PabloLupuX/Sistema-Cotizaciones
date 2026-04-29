import { useEffect, useState } from "react";
import type { QuoteDetail, QuoteStatus } from "../types";
import { getQuotePdfBlob, downloadBlobPdf } from "../utils/quotePdf";
import QuotePdfPreviewDialog from "./QuotePdfPreviewDialog";
import { useNavigate } from "react-router-dom";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

type Props = {
  open: boolean;
  setOpen: (open: boolean) => void;
  quote: QuoteDetail | null;
  saving: boolean;
  onUpdateStatus: (status: QuoteStatus) => Promise<void>;
};

function ViewQuoteDialog({
  open,
  setOpen,
  quote,
  saving,
  onUpdateStatus,
}: Props) {
  const navigate = useNavigate();
  const [status, setStatus] = useState<QuoteStatus>("PENDING");
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [openPdf, setOpenPdf] = useState(false);
  const [pdfBlob, setPdfBlob] = useState<Blob | null>(null);
  useEffect(() => {
    if (quote) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setStatus(quote.status);
    }
  }, [quote]);

  if (!quote) return null;

  const getStatusLabel = (status: QuoteStatus) => {
    switch (status) {
      case "APPROVED":
        return "Aprobada";
      case "REJECTED":
        return "Rechazada";
      case "CANCELLED":
        return "Cancelada";
      default:
        return "Pendiente";
    }
  };

  const getStatusClass = (status: QuoteStatus) => {
    switch (status) {
      case "APPROVED":
        return "rounded-full bg-green-100 text-green-700 hover:bg-green-100";
      case "REJECTED":
        return "rounded-full bg-red-100 text-red-700 hover:bg-red-100";
      case "CANCELLED":
        return "rounded-full bg-slate-100 text-slate-500 hover:bg-slate-100";
      default:
        return "rounded-full bg-yellow-100 text-yellow-700 hover:bg-yellow-100";
    }
  };

return (
  <>
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="w-[95vw] !max-w-[1050px] rounded-3xl p-0">
        <div className="max-h-[88vh] overflow-y-auto">
          <div className="border-b px-10 py-7">
            <div className="flex flex-col gap-5 md:flex-row md:items-start md:justify-between">

              {/* IZQUIERDA */}
              <DialogHeader>
                <DialogTitle className="text-2xl font-bold">
                  Cotización {quote.number}
                </DialogTitle>

                <DialogDescription>
                  Detalle completo de la cotización seleccionada.
                </DialogDescription>

                {/* 🔥 BOTÓN AQUÍ (fuera del card) */}
                <div className="mt-4">
                  <Button
                    variant="outline"
                    onClick={async () => {
                      try {
                        const blob = await getQuotePdfBlob(quote.id);
                        const url = window.URL.createObjectURL(blob);

                        setPdfBlob(blob);
                        setPdfUrl(url);
                        setOpenPdf(true);
                      // eslint-disable-next-line @typescript-eslint/no-explicit-any
                      } catch (error: any) {
                        let message = "No se pudo generar el PDF.";

                        try {
                          const text = await error.response.data.text();
                          const json = JSON.parse(text);
                          message = json.message || message;
                        // eslint-disable-next-line no-empty
                        } catch {}

                        if (message.toLowerCase().includes("empresa")) {
                          toast.error("No hay datos de empresa. Completa la configuración.");
                          navigate("/settings");
                          return;
                        }

                        toast.error(message);
                      }
                    }}
                  >
                    Descargar PDF
                  </Button>
                </div>
              </DialogHeader>

              {/* DERECHA (RECUADRO ESTADO) */}
              <div className="w-full rounded-2xl border bg-muted/20 p-4 md:w-[370px]">

                <div className="mb-3 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold">Estado global</p>
                    <p className="text-xs text-muted-foreground">
                      Cambia el estado de esta cotización
                    </p>
                  </div>

                  <Badge className={getStatusClass(quote.status)}>
                    {getStatusLabel(quote.status)}
                  </Badge>
                </div>

                <div className="flex gap-2">
                  <select
                    value={status}
                    disabled={saving}
                    onChange={(e) => setStatus(e.target.value as QuoteStatus)}
                    className="h-10 flex-1 rounded-md border border-input bg-background px-3 text-sm outline-none"
                  >
                    <option value="PENDING">Pendiente</option>
                    <option value="APPROVED">Aprobada</option>
                    <option value="REJECTED">Rechazada</option>
                    <option value="CANCELLED">Cancelada</option>
                  </select>

<Button
  type="button"
  disabled={saving || status === quote.status}
  onClick={async (e) => {
    e.preventDefault();
    e.stopPropagation();
    await onUpdateStatus(status);
  }}
  className="h-10"
>
  {saving ? "Guardando..." : "Guardar"}
</Button>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-6 px-10 py-7">
            <div className="grid gap-4 md:grid-cols-3">
              <div className="rounded-2xl border p-5">
                <p className="text-sm text-muted-foreground">Cliente</p>
                <p className="font-semibold">{quote.client.fullName}</p>
                <p className="text-sm text-muted-foreground">
                  {quote.client.documentType} {quote.client.documentNumber}
                </p>
              </div>

              <div className="rounded-2xl border p-5">
                <p className="text-sm text-muted-foreground">Emisión</p>
                <p className="font-semibold">
                  {new Date(quote.issueDate).toLocaleDateString("es-PE")}
                </p>
              </div>

              <div className="rounded-2xl border p-5">
                <p className="text-sm text-muted-foreground">Vencimiento</p>
                <p className="font-semibold">
                  {quote.expirationDate
                    ? new Date(quote.expirationDate).toLocaleDateString("es-PE")
                    : "Sin fecha"}
                </p>
              </div>
            </div>

            <div className="overflow-hidden rounded-2xl border">
              <table className="w-full text-sm">
                <thead className="bg-muted/40">
                  <tr>
                    <th className="px-4 py-3 text-left">Producto/Servicio</th>
                    <th className="px-4 py-3 text-left">Unidad</th>
                    <th className="px-4 py-3 text-right">Cantidad</th>
                    <th className="px-4 py-3 text-right">Precio</th>
                    <th className="px-4 py-3 text-right">Total</th>
                  </tr>
                </thead>

                <tbody>
                  {quote.items.map((item) => (
                    <tr key={item.id} className="border-t">
                      <td className="px-4 py-3">{item.name}</td>
                      <td className="px-4 py-3">{item.unit}</td>
                      <td className="px-4 py-3 text-right">{item.quantity}</td>
                      <td className="px-4 py-3 text-right">
                        S/ {Number(item.price).toFixed(2)}
                      </td>
                      <td className="px-4 py-3 text-right font-semibold">
                        S/ {Number(item.total).toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="ml-auto w-full max-w-sm space-y-3 rounded-2xl border p-5">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span>S/ {Number(quote.subtotal).toFixed(2)}</span>
              </div>

              <div className="flex justify-between">
                <span className="text-muted-foreground">Descuento</span>
                <span>S/ {Number(quote.discount).toFixed(2)}</span>
              </div>

              <div className="flex justify-between">
                <span className="text-muted-foreground">IGV</span>
                <span>S/ {Number(quote.tax).toFixed(2)}</span>
              </div>

              <div className="flex justify-between border-t pt-3 text-lg font-bold">
                <span>Total</span>
                <span>S/ {Number(quote.total).toFixed(2)}</span>
              </div>
            </div>

            {quote.notes && (
              <div className="rounded-2xl border p-5">
                <p className="mb-2 font-semibold">Observaciones</p>
                <p className="text-sm text-muted-foreground">{quote.notes}</p>
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
    <QuotePdfPreviewDialog
        open={openPdf}
        setOpen={setOpenPdf}
        pdfUrl={pdfUrl}
        onDownload={() => {
          if (!pdfBlob) return;
          downloadBlobPdf(pdfBlob, `${quote.number}-${quote.client.fullName}-${quote.id}.pdf`);
        }}
      />
    </>
  );
}

export default ViewQuoteDialog;