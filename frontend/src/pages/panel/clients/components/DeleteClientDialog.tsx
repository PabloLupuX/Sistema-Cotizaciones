import type { Client } from "../types";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { Button } from "@/components/ui/button";

type Props = {
  open: boolean;
  setOpen: (open: boolean) => void;
  client: Client | null;
  saving: boolean;
  onConfirm: () => void;
};

function DeleteClientDialog({
  open,
  setOpen,
  client,
  saving,
  onConfirm,
}: Props) {
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Eliminar cliente</DialogTitle>
        </DialogHeader>

        <p>
          ¿Seguro que deseas eliminar a{" "}
          <strong>{client?.fullName}</strong>?
        </p>

        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancelar
          </Button>

          <Button
            variant="destructive"
            onClick={onConfirm}
            disabled={saving}
          >
            {saving ? "Eliminando..." : "Eliminar"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default DeleteClientDialog;