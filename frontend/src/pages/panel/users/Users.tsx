import { useEffect, useRef, useState } from "react";
import Layout from "@/components/layout/Layout";
import api from "@/api/axios";

import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { toast } from "sonner";

import type { User, UserForm, Role } from "./types";
import { initialUserForm } from "./types";
import UsersTable from "./components/UsersTable";
import UserFormDialog from "./components/UserFormDialog";
import DeleteUserDialog from "./components/DeleteUserDialog";

function Users() {
  const [users, setUsers] = useState<User[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [search, setSearch] = useState("");

  const [page, setPage] = useState(1);
  const [perPage] = useState(10);
  const [totalPages, setTotalPages] = useState(1);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [formOpen, setFormOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [deletingUser, setDeletingUser] = useState<User | null>(null);

  const [form, setForm] = useState<UserForm>(initialUserForm);

  const firstSearchRender = useRef(true);
  const isFirstLoad = useRef(true);

  useEffect(() => {
    const handleStatus = (event: Event) => {
      const e = event as CustomEvent<{
        userId: number;
        isOnline: boolean;
      }>;

      setUsers((prev) =>
        prev.map((u) =>
          u.id === e.detail.userId ? { ...u, isOnline: e.detail.isOnline } : u
        )
      );
    };

    window.addEventListener("UserStatusChanged", handleStatus);

    return () => {
      window.removeEventListener("UserStatusChanged", handleStatus);
    };
  }, []);

  useEffect(() => {
    const handleForceLogout = () => {
      toast.error("Tu sesión ha sido cerrada.");
      localStorage.removeItem("token");
      window.location.href = "/login";
    };

    window.addEventListener("ForceLogout", handleForceLogout);

    return () => {
      window.removeEventListener("ForceLogout", handleForceLogout);
    };
  }, []);

  const getUsers = async (currentPage = page, showSkeleton = false) => {
    if (isFirstLoad.current || showSkeleton) {
      setLoading(true);
    }

    try {
      const response = await api.get("/users", {
        params: {
          page: currentPage,
          perPage,
          search: search || undefined,
        },
      });

      setUsers(response.data.data ?? []);
      setTotalPages(response.data.pagination?.totalPages ?? 1);
    } catch (error) {
      console.error("Error al listar usuarios", error);
    } finally {
      setLoading(false);
      isFirstLoad.current = false;
    }
  };

  const getRoles = async () => {
    try {
      const response = await api.get("/roles", {
        params: {
          page: 1,
          perPage: 100,
        },
      });

      setRoles(response.data?.data ?? []);
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Error al listar roles.");
    }
  };

  useEffect(() => {
    getRoles();
  }, []);

  useEffect(() => {
    getUsers(page, true);
  }, [page]);

  useEffect(() => {
    if (firstSearchRender.current) {
      firstSearchRender.current = false;
      return;
    }

    const timer = setTimeout(() => {
      if (page === 1) {
        getUsers(1, false);
      } else {
        setPage(1);
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [search]);

  const handleSearch = () => {
    if (page === 1) {
      getUsers(1, false);
    } else {
      setPage(1);
    }
  };

  const openCreateModal = () => {
    setEditingUser(null);
    setForm({
      ...initialUserForm,
      roleId: roles[0]?.id ?? 0,
    });
    setFormOpen(true);
  };

  const openEditModal = (user: User) => {
    setEditingUser(user);

    setForm({
      username: user.username,
      name: user.name,
      email: user.email,
      password: "",
      birthDate: user.birthDate?.split("T")[0] || "",
      documentType: user.documentType,
      documentNumber: user.documentNumber,
      roleId: user.roleId,
      isActive: user.isActive,
    });

    setFormOpen(true);
  };

  const openDeleteModal = (user: User) => {
    setDeletingUser(user);
    setDeleteOpen(true);
  };

  const handleSubmit = async () => {
    setSaving(true);

    try {
      const payload: any = {
        username: form.username.trim(),
        name: form.name.trim(),
        email: form.email.trim(),
        birthDate: form.birthDate || null,
        documentType: form.documentType,
        documentNumber: form.documentNumber.trim(),
        roleId: form.roleId,
        isActive: form.isActive,
      };

      if (form.password.trim()) {
        payload.password = form.password.trim();
      }

      if (editingUser) {
        await api.put(`/users/${editingUser.id}`, payload);

        toast.success("Usuario actualizado correctamente.", {
          id: "save-user",
        });
      } else {
        await api.post("/users", {
          ...payload,
          password: form.password.trim(),
        });

        toast.success("Usuario creado correctamente.", {
          id: "save-user",
        });
      }

      setFormOpen(false);
      await getUsers(page, false);
    } catch (error: any) {
      toast.error(
        error.response?.data?.message || "No se pudo guardar el usuario.",
        { id: "save-user" }
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDeactivate = async () => {
    if (!deletingUser) return;

    setSaving(true);

    toast.loading("Cambiando estado...", {
      id: "status-user",
    });

    try {
      await api.patch(`/users/${deletingUser.id}/status`);

      toast.success("Estado actualizado.", {
        id: "status-user",
      });

      setDeleteOpen(false);
      setDeletingUser(null);

      await getUsers(page, false);
    } catch (error: any) {
      toast.error(
        error.response?.data?.message || "No se pudo cambiar el estado.",
        { id: "status-user" }
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingUser) return;

    setSaving(true);

    toast.loading("Eliminando usuario...", {
      id: "delete-user",
    });

    try {
      await api.delete(`/users/${deletingUser.id}`);

      toast.success("Usuario eliminado correctamente.", {
        id: "delete-user",
      });

      setDeleteOpen(false);
      setDeletingUser(null);

      await getUsers(page, false);
    } catch (error: any) {
      toast.error(
        error.response?.data?.message || "No se pudo eliminar el usuario.",
        { id: "delete-user" }
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <Layout title="Usuarios" subtitle="Gestión de usuarios del sistema">
      <div className="mb-6 flex justify-end">
        <Button onClick={openCreateModal}>
          <Plus className="mr-2 h-4 w-4" />
          Nuevo usuario
        </Button>
      </div>

      <UsersTable
        users={users}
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

      <UserFormDialog
        open={formOpen}
        setOpen={setFormOpen}
        editingUser={editingUser}
        form={form}
        setForm={setForm}
        roles={roles}
        saving={saving}
        onSubmit={handleSubmit}
      />

      <DeleteUserDialog
        open={deleteOpen}
        setOpen={setDeleteOpen}
        user={deletingUser}
        saving={saving}
        onConfirm={handleDelete}
        onDeactivate={handleDeactivate}
      />
    </Layout>
  );
}

export default Users;