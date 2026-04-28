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

const moduleLabels: Record<string, string> = {
  user: "Usuarios",
  client: "Clientes",
  item: "Productos",
  quote: "Cotizaciones",
  role: "Roles",
  report: "Reportes",
  config: "Configuración",
  general: "General",
};

const actionLabels: Record<string, string> = {
  view: "Ver",
  create: "Crear",
  edit: "Editar",
  delete: "Eliminar",
};

const formatPermissionName = (name: string) => {
  const [action, module] = name.split("_");

  const actionLabel =
    actionLabels[action] ?? action.charAt(0).toUpperCase() + action.slice(1);

  const moduleLabel =
    moduleLabels[module] ?? module.charAt(0).toUpperCase() + module.slice(1);

  return `${actionLabel} ${moduleLabel}`;
};

const groupPermissions = (permissions: Permission[]) => {
  const groups: Record<string, Permission[]> = {};

  permissions.forEach((permission) => {
    const [, module] = permission.name.split("_");
    const moduleKey = module || "general";

    if (!groups[moduleKey]) {
      groups[moduleKey] = [];
    }

    groups[moduleKey].push(permission);
  });

  return groups;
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
    const toggleAllPermissions = (permissionIds: number[]) => {
    setForm((prev) => {
      const allSelected = permissionIds.every((id) =>
        prev.permissionIds.includes(id)
      );

      return {
        ...prev,
        permissionIds: allSelected
          ? prev.permissionIds.filter((id) => !permissionIds.includes(id))
          : Array.from(new Set([...prev.permissionIds, ...permissionIds])),
      };
    });
  };
  const isAllSelected = (permissionIds: number[]) =>
  permissionIds.every((id) => form.permissionIds.includes(id));

  const isSomeSelected = (permissionIds: number[]) =>
  permissionIds.some((id) => form.permissionIds.includes(id));
  const groupedPermissions = groupPermissions(permissions);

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

            {permissions.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                No hay permisos registrados.
              </p>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {Object.entries(groupedPermissions).map(([module, perms]) => (
                  <div key={module} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-semibold text-muted-foreground">
                        {moduleLabels[module] ??
                          module.charAt(0).toUpperCase() + module.slice(1)}
                      </p>

                      <div className="flex items-center gap-2">
                        <Checkbox
                          checked={
                            isAllSelected(perms.map((p) => p.id))
                              ? true
                              : isSomeSelected(perms.map((p) => p.id))
                              ? "indeterminate"
                              : false
                          }
                          onCheckedChange={() =>
                            toggleAllPermissions(perms.map((p) => p.id))
                          }
                        />
                        <span className="text-xs text-muted-foreground">
                          Todos
                        </span>
                      </div>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      {perms.map((permission) => (
                        <label
                          key={permission.id}
                          className="flex cursor-pointer items-center gap-3 rounded-xl border p-3 hover:bg-muted/50"
                        >
                          <Checkbox
                            checked={form.permissionIds.includes(permission.id)}
                            onCheckedChange={() =>
                              togglePermission(permission.id)
                            }
                          />

                          <span className="text-sm font-medium">
                            {formatPermissionName(permission.name)}
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => setOpen(false)}
            disabled={saving}
          >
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