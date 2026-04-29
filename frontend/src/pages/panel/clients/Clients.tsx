import { useEffect, useRef, useState } from "react";
import Layout from "@/components/layout/Layout";
import api from "@/api/axios";

import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { toast } from "sonner";

import type { Client, ClientForm } from "./types";
import { initialClientForm } from "./types";

import ClientsTable from "./components/ClientsTable";
import ClientFormDialog from "./components/ClientFormDialog";
import DeleteClientDialog from "./components/DeleteClientDialog";

function Clients() {
  const [clients, setClients] = useState<Client[]>([]);
  const [search, setSearch] = useState("");
  const [clientTypeFilter, setClientTypeFilter] = useState("");

  const [page, setPage] = useState(1);
  const [perPage] = useState(10);
  const [totalPages, setTotalPages] = useState(1);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const firstFilterRender = useRef(true);
  const isFirstLoad = useRef(true);

  const [formOpen, setFormOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const [editingClient, setEditingClient] = useState<Client | null>(null);
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);

  const [form, setForm] = useState<ClientForm>(initialClientForm);

  const getApiErrorMessage = (error: any, fallback: string) => {
    return (
      error?.response?.data?.message ||
      error?.response?.data?.title ||
      fallback
    );
  };

  const loadClients = async (currentPage = page) => {
    if (isFirstLoad.current) {
      setLoading(true);
    }

    try {
      const response = await api.get("/clients", {
        params: {
          search: search || undefined,
          clientType: clientTypeFilter || undefined,
          page: currentPage,
          perPage,
        },
      });

      setClients(response.data?.data ?? []);
      setTotalPages(response.data?.totalPages ?? 1);
    } catch (error: any) {
      toast.error(getApiErrorMessage(error, "Error al cargar los clientes"));
    } finally {
      setLoading(false);
      isFirstLoad.current = false;
    }
  };

  useEffect(() => {
    loadClients(page);
  }, [page]);

  useEffect(() => {
    if (firstFilterRender.current) {
      firstFilterRender.current = false;
      return;
    }

    const timeout = setTimeout(() => {
      if (page === 1) {
        loadClients(1);
      } else {
        setPage(1);
      }
    }, 400);

    return () => clearTimeout(timeout);
  }, [search, clientTypeFilter]);

  const openCreate = () => {
    setEditingClient(null);
    setForm(initialClientForm);
    setFormOpen(true);
  };

  const openEdit = (client: Client) => {
    setEditingClient(client);

    setForm({
      clientType: client.clientType,
      documentType: client.documentType,
      documentNumber: client.documentNumber ?? "",
      firstName: client.firstName ?? "",
      lastName: client.lastName ?? "",
      businessName: client.businessName ?? "",
      tradeName: client.tradeName ?? "",
      phone: client.phone ?? "",
      email: client.email ?? "",
      address: client.address ?? "",
    });

    setFormOpen(true);
  };

  const openDelete = (client: Client) => {
    setSelectedClient(client);
    setDeleteOpen(true);
  };

  const validateClientForm = () => {
    const documentNumber = form.documentNumber.trim();

    if (!documentNumber) {
      toast.error("Ingrese el número de documento.");
      return false;
    }

    if (form.documentType === "DNI" && documentNumber.length !== 8) {
      toast.error("El DNI debe tener 8 dígitos.");
      return false;
    }

    if (form.documentType === "RUC" && documentNumber.length !== 11) {
      toast.error("El RUC debe tener 11 dígitos.");
      return false;
    }

    if (form.clientType === "PERSON") {
      if (!form.firstName.trim()) {
        toast.error("Ingrese los nombres del cliente.");
        return false;
      }

      if (!form.lastName.trim()) {
        toast.error("Ingrese los apellidos del cliente.");
        return false;
      }
    }

    if (form.clientType === "COMPANY") {
      if (!form.businessName.trim()) {
        toast.error("Ingrese la razón social.");
        return false;
      }
    }

    return true;
  };

  const handleSubmit = async () => {
    if (!validateClientForm()) return;

    try {
      setSaving(true);

      const payload = {
        ...form,
        documentNumber: form.documentNumber.trim(),
        firstName: form.clientType === "PERSON" ? form.firstName.trim() : null,
        lastName: form.clientType === "PERSON" ? form.lastName.trim() : null,
        businessName:
          form.clientType === "COMPANY" ? form.businessName.trim() : null,
        tradeName: form.clientType === "COMPANY" ? form.tradeName.trim() : null,
        phone: form.phone.trim() || null,
        email: form.email.trim() || null,
        address: form.address.trim() || null,
      };

      if (editingClient) {
        const response = await api.put(`/clients/${editingClient.id}`, payload);
        toast.success(
          response.data?.message ?? "Cliente actualizado correctamente"
        );
      } else {
        const response = await api.post("/clients", payload);
        toast.success(
          response.data?.message ?? "Cliente registrado correctamente"
        );
      }

      setFormOpen(false);
      setEditingClient(null);
      setForm(initialClientForm);

      await loadClients(page);
    } catch (error: any) {
      toast.error(getApiErrorMessage(error, "Error al guardar el cliente"));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedClient) return;

    try {
      setSaving(true);

      const response = await api.delete(`/clients/${selectedClient.id}`);

      toast.success(response.data?.message ?? "Cliente eliminado correctamente");
      setDeleteOpen(false);
      setSelectedClient(null);

      await loadClients(page);
    } catch (error: any) {
      toast.error(getApiErrorMessage(error, "Error al eliminar el cliente"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Layout
      title="Clientes"
      subtitle="Gestión de personas y empresas para cotizaciones"
    >
      <div className="mb-6 flex justify-end">
        <Button onClick={openCreate}>
          <Plus className="mr-2 h-4 w-4" />
          Nuevo cliente
        </Button>
      </div>

      <ClientsTable
        clients={clients}
        search={search}
        setSearch={setSearch}
        clientTypeFilter={clientTypeFilter}
        setClientTypeFilter={setClientTypeFilter}
        loading={loading}
        page={page}
        totalPages={totalPages}
        setPage={setPage}
        onEdit={openEdit}
        onDelete={openDelete}
      />

      <ClientFormDialog
        open={formOpen}
        setOpen={setFormOpen}
        editingClient={editingClient}
        form={form}
        setForm={setForm}
        saving={saving}
        onSubmit={handleSubmit}
      />

      <DeleteClientDialog
        open={deleteOpen}
        setOpen={setDeleteOpen}
        client={selectedClient}
        saving={saving}
        onConfirm={handleDelete}
      />
    </Layout>
  );
}

export default Clients;