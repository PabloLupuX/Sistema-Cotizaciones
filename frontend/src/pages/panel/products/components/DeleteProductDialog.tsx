import { AlertTriangle } from "lucide-react";

import type { Product } from "../types";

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
  product: Product | null;
  deleting: boolean;
  onConfirm: () => void;
};

function DeleteProductDialog({
  open,
  setOpen,
  product,
  deleting,
  onConfirm,
}: Props) {
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="w-[92vw] !max-w-md rounded-3xl">
        <DialogHeader>
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-red-50">
            <AlertTriangle className="h-6 w-6 text-red-500" />
          </div>

          <DialogTitle className="text-xl font-bold">
            Desactivar producto o servicio
          </DialogTitle>

          <DialogDescription>
            Esta acción no eliminará el registro de forma permanente, solo lo
            marcará como inactivo.
          </DialogDescription>
        </DialogHeader>

        <div className="rounded-2xl border bg-slate-50 p-4">
          <p className="text-sm text-slate-500">Registro seleccionado</p>
          <p className="mt-1 font-semibold text-slate-800">
            {product?.name}
          </p>
          <p className="text-sm text-slate-500">
            {product?.type === "Product" ? "Producto" : "Servicio"} ·{" "}
            {product?.unit}
          </p>
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <Button
            type="button"
            variant="outline"
            disabled={deleting}
            onClick={() => setOpen(false)}
          >
            Cancelar
          </Button>

          <Button
            type="button"
            disabled={deleting}
            onClick={onConfirm}
            className="bg-red-600 text-white hover:bg-red-700"
          >
            {deleting ? "Desactivando..." : "Sí, desactivar"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default DeleteProductDialog;