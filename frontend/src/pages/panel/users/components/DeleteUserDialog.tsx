import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
} from "@/components/ui/alert-dialog";

import type { User } from "../types";

type Props = {
  open: boolean;
  setOpen: (value: boolean) => void;
  user: User | null;
  saving: boolean;
  onConfirm: () => void;
  onDeactivate: () => void;
};

function DeleteUserDialog({ open, setOpen, user, saving, onConfirm, onDeactivate }: Props) {
  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Eliminar usuario</AlertDialogTitle>

          <AlertDialogDescription>
            {user?.isActive ? (
              <>
                El usuario <strong>{user?.name}</strong> será desactivado.
              </>
            ) : (
              <>
                El usuario <strong>{user?.name}</strong> será activado.
              </>
            )}
            <br />
            Si el usuario está conectado, su sesión se cerrará automáticamente.
          </AlertDialogDescription>

          <div className="mt-4">
            <Button
              variant="secondary"
              onClick={onDeactivate}
              disabled={saving}
              className="w-full"
            >
              {saving
                ? "Procesando..."
                : user?.isActive
                ? "Desactivar usuario"
                : "Activar usuario"}
            </Button>
          </div>
        </AlertDialogHeader>

        <AlertDialogFooter>
          <AlertDialogCancel disabled={saving}>
            Cancelar
          </AlertDialogCancel>

          <Button
            variant="destructive"
            onClick={onConfirm}
            disabled={saving}
          >
            {saving ? "Eliminando..." : "Eliminar"}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export default DeleteUserDialog;