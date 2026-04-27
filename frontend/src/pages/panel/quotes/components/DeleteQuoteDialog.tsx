import type { Quote } from "../types";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

import { Button } from "@/components/ui/button";

type Props = {
  open: boolean;
  setOpen: (open: boolean) => void;
  quote: Quote | null;
  deleting: boolean;
  onConfirm: () => void;
};

function DeleteQuoteDialog({
  open,
  setOpen,
  quote,
  deleting,
  onConfirm,
}: Props) {
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="rounded-3xl">
        <DialogHeader>
          <DialogTitle>Eliminar cotización</DialogTitle>
          <DialogDescription>
            Esta acción eliminará la cotización y sus detalles.
          </DialogDescription>
        </DialogHeader>

        <p className="text-sm">
          ¿Seguro que deseas eliminar la cotización{" "}
          <strong>{quote?.number}</strong>?
        </p>

        <div className="flex justify-end gap-2">
          <Button
            variant="outline"
            disabled={deleting}
            onClick={() => setOpen(false)}
          >
            Cancelar
          </Button>

          <Button variant="destructive" disabled={deleting} onClick={onConfirm}>
            {deleting ? "Eliminando..." : "Eliminar"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default DeleteQuoteDialog;