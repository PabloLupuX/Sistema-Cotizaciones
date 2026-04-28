import { useState } from "react";
import { toast } from "sonner";

import api from "@/api/axios";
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

import type { Role } from "../types";

type Props = {
  open: boolean;
  setOpen: (value: boolean) => void;
  role: Role | null;
  onSuccess: () => void; // para recargar la lista
};

function DeleteRolDialog({ open, setOpen, role, onSuccess }: Props) {
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    if (!role) return;

    setDeleting(true);

    toast.loading("Eliminando rol...", { id: "delete-role" });

    try {
      await api.delete(`/roles/${role.id}`);

      toast.success("Rol eliminado correctamente.", {
        id: "delete-role",
      });

      setOpen(false);
      onSuccess();
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
      toast.error(
        error.response?.data?.message ||
          "No se pudo eliminar el rol.",
        {
          id: "delete-role",
        }
      );
    } finally {
      setDeleting(false);
    }
  };

  const isProtected =
    role?.id === 1 || role?.name.toLowerCase() === "admin";

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            ¿Eliminar rol?
          </AlertDialogTitle>

          <AlertDialogDescription>
            {isProtected ? (
              <span className="text-red-500">
                Este rol está protegido y no puede ser eliminado.
              </span>
            ) : (
              <>
                Estás a punto de eliminar el rol{" "}
                <span className="font-semibold">
                  {role?.name}
                </span>
                . Esta acción no se puede deshacer.
              </>
            )}
          </AlertDialogDescription>
        </AlertDialogHeader>

        <AlertDialogFooter>
          <AlertDialogCancel disabled={deleting}>
            Cancelar
          </AlertDialogCancel>

          <Button
            variant="destructive"
            onClick={handleDelete}
            disabled={deleting || isProtected}
          >
            {deleting ? "Eliminando..." : "Eliminar"}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export default DeleteRolDialog;