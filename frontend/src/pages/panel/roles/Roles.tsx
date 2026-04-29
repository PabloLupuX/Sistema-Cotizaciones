import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Plus } from "lucide-react";

import Layout from "@/components/layout/Layout";
import api from "@/api/axios";
import { Button } from "@/components/ui/button";

import type { Role, RoleForm, Permission } from "./types";
import { initialRoleForm } from "./types";
import RolesTable from "./components/RolesTable";
import RoleFormDialog from "./components/RoleFormDialog";
import DeleteRolDialog from "./components/DeleteRolDialog";

function Roles() {
  const [roles, setRoles] = useState<Role[]>([]);
  const [permissions, setPermissions] = useState<Permission[]>([]);

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [perPage] = useState(10);
  const [totalPages, setTotalPages] = useState(1);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [open, setOpen] = useState(false);
  const [editingRole, setEditingRole] = useState<Role | null>(null);
  const [form, setForm] = useState<RoleForm>(initialRoleForm);

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [roleToDelete, setRoleToDelete] = useState<Role | null>(null);

  const firstSearchRender = useRef(true);
  const isFirstLoad = useRef(true);

  const getRoles = async (currentPage = page, showSkeleton = false) => {
    if (isFirstLoad.current || showSkeleton) {
      setLoading(true);
    }

    try {
      const response = await api.get("/roles", {
        params: {
          search,
          page: currentPage,
          perPage,
        },
      });

      setRoles(response.data?.data ?? []);
      setTotalPages(response.data?.totalPages ?? 1);
    } catch (error) {
      console.error(error);
      toast.error("No se pudieron cargar los roles.");
    } finally {
      setLoading(false);
      isFirstLoad.current = false;
    }
  };

  const getPermissions = async () => {
    try {
      const response = await api.get("/roles/permissions");
      setPermissions(response.data ?? []);
    } catch (error) {
      console.error(error);
      toast.error("No se pudieron cargar los permisos.");
    }
  };

  useEffect(() => {
    getRoles(page, true);
  }, [page]);

  useEffect(() => {
    getPermissions();
  }, []);

  useEffect(() => {
    if (firstSearchRender.current) {
      firstSearchRender.current = false;
      return;
    }

    const timer = setTimeout(() => {
      if (page === 1) {
        getRoles(1, false);
      } else {
        setPage(1);
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [search]);

  const handleSearch = () => {
    if (page === 1) {
      getRoles(1, false);
    } else {
      setPage(1);
    }
  };

  const openCreateModal = () => {
    setEditingRole(null);
    setForm(initialRoleForm);
    setOpen(true);
  };

  const openDeleteModal = (role: Role) => {
    setRoleToDelete(role);
    setDeleteOpen(true);
  };

  const openEditModal = (role: Role) => {
    setEditingRole(role);
    setForm({
      name: role.name,
      permissionIds: role.permissions.map((permission) => permission.id),
    });
    setOpen(true);
  };

  const handleSubmit = async () => {
    if (!form.name.trim()) {
      toast.error("Ingrese el nombre del rol.");
      return;
    }

    setSaving(true);

    toast.loading(editingRole ? "Actualizando rol..." : "Creando rol...", {
      id: "save-role",
    });

    try {
      const payload = {
        name: form.name.trim().toUpperCase(),
        permissionIds: form.permissionIds,
      };

      if (editingRole) {
        await api.put(`/roles/${editingRole.id}`, payload);

        toast.success("Rol actualizado correctamente.", {
          id: "save-role",
        });
      } else {
        await api.post("/roles", payload);

        toast.success("Rol creado correctamente.", {
          id: "save-role",
        });
      }

      setOpen(false);
      setEditingRole(null);
      setForm(initialRoleForm);

      await getRoles(page, false);
    } catch (error: any) {
      toast.error(error.response?.data?.message || "No se pudo guardar el rol.", {
        id: "save-role",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Layout title="Roles y permisos" subtitle="Gestión de accesos del sistema">
      <div className="mb-6 flex justify-end">
        <Button onClick={openCreateModal}>
          <Plus className="mr-2 h-4 w-4" />
          Nuevo rol
        </Button>
      </div>

      <RolesTable
        roles={roles}
        search={search}
        setSearch={setSearch}
        loading={loading}
        page={page}
        totalPages={totalPages}
        setPage={setPage}
        onSearch={handleSearch}
        onEdit={openEditModal}
        onDelete={openDeleteModal}
      />

      <RoleFormDialog
        open={open}
        setOpen={setOpen}
        editingRole={editingRole}
        form={form}
        setForm={setForm}
        permissions={permissions}
        saving={saving}
        onSubmit={handleSubmit}
      />

      <DeleteRolDialog
        open={deleteOpen}
        setOpen={setDeleteOpen}
        role={roleToDelete}
        onSuccess={() => getRoles(page, false)}
      />
    </Layout>
  );
}

export default Roles;