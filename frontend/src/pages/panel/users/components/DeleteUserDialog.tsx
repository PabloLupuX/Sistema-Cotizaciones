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
            Esta acción eliminará al usuario{" "}
            <strong>{user?.name || "seleccionado"}</strong>.
            <br />
            Si el usuario está conectado, su sesión se cerrará automáticamente.
          </AlertDialogDescription>
        </AlertDialogHeader>

          <AlertDialogFooter>
            <AlertDialogCancel disabled={saving}>
              Cancelar
            </AlertDialogCancel>

            <Button
              variant="secondary"
              onClick={onDeactivate}
              disabled={saving}
            >
              {saving ? "Procesando..." : "Desactivar"}
            </Button>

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


//FALTA PONER QUE EN ESTE CASO CUANDO YO EDITE O ACTUALICE SI EN ESTE CASO DESACTIVO EL ESTADO Y LO PASO A INACTIVO DEBERIA TAMBIEN EL ONLINE PASAR A DESCONECTADO.