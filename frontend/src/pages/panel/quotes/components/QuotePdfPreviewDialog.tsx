import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

type Props = {
  open: boolean;
  setOpen: (open: boolean) => void;
  pdfUrl: string | null;
  onDownload: () => void;
};

function QuotePdfPreviewDialog({
  open,
  setOpen,
  pdfUrl,
  onDownload,
}: Props) {
  if (!pdfUrl) return null;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
<DialogContent className="w-[95vw] !max-w-[900px] h-[90vh] flex flex-col rounded-3xl">
            <DialogHeader>
          <DialogTitle>Vista previa del PDF</DialogTitle>
        </DialogHeader>

        <div className="flex-1">
          <iframe
            src={pdfUrl}
            className="w-full h-full rounded-md border"
          />
        </div>

        <div className="flex justify-end">
          <Button
            onClick={() => {
                onDownload();
                toast.success("PDF descargado correctamente");
            }}
            >
            Descargar PDF
            </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default QuotePdfPreviewDialog;