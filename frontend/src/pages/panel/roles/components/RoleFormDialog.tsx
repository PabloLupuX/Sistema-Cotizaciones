import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import type { Role, RoleForm, Permission } from "../types";

type Props = {
  open: boolean;
  setOpen: (value: boolean) => void;
  editingRole: Role | null;
  form: RoleForm;
  setForm: React.Dispatch<React.SetStateAction<RoleForm>>;
  permissions: Permission[];
  saving: boolean;
  onSubmit: () => void;
};

function RoleFormDialog({
  open,
  setOpen,
  editingRole,
  form,
  setForm,
  permissions,
  saving,
  onSubmit,
}: Props) {
  const togglePermission = (permissionId: number) => {
    setForm((prev) => {
      const exists = prev.permissionIds.includes(permissionId);

      return {
        ...prev,
        permissionIds: exists
          ? prev.permissionIds.filter((id) => id !== permissionId)
          : [...prev.permissionIds, permissionId],
      };
    });
  };
const formatPermissionName = (name: string) => {
  return name
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
};

const groupPermissions = (permissions: Permission[]) => {
  const groups: Record<string, Permission[]> = {};

  permissions.forEach((perm) => {
    const parts = perm.name.split("_");
    const module = parts[1] || "general"; // user, quote, etc.

    if (!groups[module]) {
      groups[module] = [];
    }

    groups[module].push(perm);
  });

  return groups;
};
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>{editingRole ? "Editar rol" : "Nuevo rol"}</DialogTitle>

          <DialogDescription>
            Define el nombre del rol y selecciona los permisos que tendrá.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          <div className="space-y-2">
            <Label>Nombre del rol</Label>
            <Input
              value={form.name}
              placeholder="Ejemplo: VENDEDOR"
              onChange={(e) =>
                setForm({ ...form, name: e.target.value.toUpperCase() })
              }
            />
          </div>

          <div className="space-y-3">
            <Label>Permisos</Label>

            <div className="grid gap-3 sm:grid-cols-2">
        {Object.entries(groupPermissions(permissions)).map(
  ([module, perms]) => (
    <div key={module} className="space-y-2">
      
      {/* Título del módulo */}
      <p className="text-sm font-semibold capitalize text-muted-foreground">
        {module === "user" && "Usuarios"}
        {module === "quote" && "Cotizaciones"}
        {!["user", "quote"].includes(module) && module}
      </p>

      {/* Permisos */}
      <div className="grid gap-3 sm:grid-cols-2">
        {perms.map((permission) => (
          <label
            key={permission.id}
            className="flex cursor-pointer items-center gap-3 rounded-xl border p-3 hover:bg-muted/50"
          >
            <Checkbox
              checked={form.permissionIds.includes(permission.id)}
              onCheckedChange={() => togglePermission(permission.id)}
            />

            <span className="text-sm font-medium">
              {formatPermissionName(permission.name)}
            </span>
          </label>
        ))}
      </div>
    </div>
  )
)}
            </div>

            {permissions.length === 0 && (
              <p className="text-sm text-muted-foreground">
                No hay permisos registrados.
              </p>
            )}
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)} disabled={saving}>
            Cancelar
          </Button>

          <Button onClick={onSubmit} disabled={saving}>
            {saving ? "Guardando..." : editingRole ? "Actualizar" : "Guardar"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default RoleFormDialog;