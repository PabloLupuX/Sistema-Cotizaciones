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
  onToggle: () => void;
  onDelete: () => void;
};

function DeleteProductDialog({
  open,
  setOpen,
  product,
  deleting,
  onToggle,
  onDelete,
}: Props) {
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="w-[92vw] !max-w-md rounded-3xl">
        <DialogHeader>
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-red-50">
            <AlertTriangle className="h-6 w-6 text-red-500" />
          </div>

          <DialogTitle className="text-xl font-bold">
            Gestionar producto o servicio
          </DialogTitle>

          <DialogDescription>
            Puedes activar/desactivar el registro o eliminarlo permanentemente.
          </DialogDescription>
        </DialogHeader>

        <div className="rounded-2xl border bg-slate-50 p-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <p className="text-sm text-slate-500">Registro seleccionado</p>

              <p className="mt-1 font-semibold text-slate-800">
                {product?.name}
              </p>

              <p className="text-sm text-slate-500">
                {product?.type === "Product" ? "Producto" : "Servicio"} ·{" "}
                {product?.unit}
              </p>
            </div>

            <Button
              type="button"
              size="sm"
              disabled={deleting}
              onClick={onToggle}
              variant={product?.isActive ? "outline" : "default"}
              className={
                product?.isActive
                  ? ""
                  : ""
              }
            >
              {deleting
                ? product?.isActive
                  ? "Desactivando..."
                  : "Activando..."
                : product?.isActive
                ? "Desactivar"
                : "Activar"}
            </Button>
          </div>
        </div>
        <div className="flex justify-end gap-3 pt-4">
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
            onClick={onDelete}
            className="bg-red-600 text-white hover:bg-red-700"
          >
            {deleting ? "Eliminando..." : "Eliminar"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default DeleteProductDialog;