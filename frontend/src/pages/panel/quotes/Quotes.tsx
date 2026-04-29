import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Plus } from "lucide-react";

import Layout from "@/components/layout/Layout";
import api from "@/api/axios";
import { Button } from "@/components/ui/button";

import type {
  Quote,
  QuoteForm,
  ClientOption,
  ProductOption,
  QuoteDetail,
  QuoteStatus,
} from "./types";

import { initialQuoteForm } from "./types";

import QuotesTable from "./components/QuotesTable";
import QuoteFormDialog from "./components/QuoteFormDialog";
import DeleteQuoteDialog from "./components/DeleteQuoteDialog";
import ViewQuoteDialog from "./components/ViewQuoteDialog";
import { useSearchParams } from "react-router-dom";
function Quotes() {
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [clients, setClients] = useState<ClientOption[]>([]);
  const [products, setProducts] = useState<ProductOption[]>([]);

  const [form, setForm] = useState<QuoteForm>(initialQuoteForm);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const [quoteToDelete, setQuoteToDelete] = useState<Quote | null>(null);
  const [quoteDetail, setQuoteDetail] = useState<QuoteDetail | null>(null);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
const firstFilterRender = useRef(true);
const isFirstLoad = useRef(true);
  const [open, setOpen] = useState(false);
  const [openDelete, setOpenDelete] = useState(false);
  const [openView, setOpenView] = useState(false);
const [searchParams, setSearchParams] = useSearchParams();
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const getApiErrorMessage = (error: any, fallback: string) => {
    return (
      error?.response?.data?.message ||
      error?.response?.data?.title ||
      fallback
    );
  };

const getQuotes = async () => {
  if (isFirstLoad.current) {
    setLoading(true);
  }



  try {
    const response = await api.get("/quotes", {
      params: {
        search,
        status: statusFilter || null,
        page,
        perPage: 10,
      },
    });

    setQuotes(response.data?.data ?? []);
    setTotalPages(response.data?.totalPages ?? 1);
  } catch (error: any) {
    toast.error(
      getApiErrorMessage(error, "No se pudieron cargar las cotizaciones.")
    );
  } finally {
    setLoading(false);
    isFirstLoad.current = false;
  }
};

useEffect(() => {
  getQuotes();
}, [page]);

useEffect(() => {
  const timer = setTimeout(() => {
    setPage(1);
    getQuotes();
  }, 400);

  return () => clearTimeout(timer);
}, [search, statusFilter]);
  const getClients = async () => {
    const response = await api.get("/clients", {
      params: {
        perPage: 100,
      },
    });

    setClients(response.data?.data ?? []);
  };

  const getProducts = async () => {
    const response = await api.get("/products", {
      params: {
        perPage: 100,
      },
    });

    setProducts(response.data?.data ?? []);
  };

  useEffect(() => {
    getQuotes();
  }, [page]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setPage(1);
      getQuotes();
    }, 400);

    return () => clearTimeout(timer);
  }, [search, statusFilter]);

  const openCreateModal = async () => {
    try {
      setForm(initialQuoteForm);
      await Promise.all([getClients(), getProducts()]);
      setOpen(true);
    } catch (error: any) {
      toast.error(
        getApiErrorMessage(error, "No se pudieron cargar clientes o productos.")
      );
    }
  };

  const openViewModal = async (quote: Quote) => {
    try {
      const response = await api.get(`/quotes/${quote.id}`);
      setQuoteDetail(response.data);
      setOpenView(true);
    } catch (error: any) {
      toast.error(
        getApiErrorMessage(error, "No se pudo cargar el detalle de la cotización.")
      );
    }
  };

  const openDeleteModal = (quote: Quote) => {
    setQuoteToDelete(quote);
    setOpenDelete(true);
  };

  const handleSubmit = async () => {
    if (!form.clientId) {
      toast.error("Seleccione un cliente.");
      return;
    }

    if (form.items.length === 0) {
      toast.error("Agregue al menos un producto o servicio.");
      return;
    }

    const hasInvalidItem = form.items.some(
      (item) => !item.productId || item.quantity <= 0 || item.price <= 0
    );

    if (hasInvalidItem) {
      toast.error("Revise los productos, cantidades y precios.");
      return;
    }

    setSaving(true);
    toast.loading("Creando cotización...", { id: "save-quote" });

    try {
      const payload = {
        clientId: form.clientId,
        expirationDate: form.expirationDate || null,
        discount: Number(form.discount || 0),
        notes: form.notes.trim(),
        items: form.items.map((item) => ({
          productId: item.productId,
          quantity: Number(item.quantity),
          price: Number(item.price),
        })),
      };

      await api.post("/quotes", payload);

      toast.success("Cotización creada correctamente.", {
        id: "save-quote",
      });

      setOpen(false);
      setForm(initialQuoteForm);

      await getQuotes();
    } catch (error: any) {
      toast.error(
        getApiErrorMessage(error, "No se pudo crear la cotización."),
        { id: "save-quote" }
      );
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateStatus = async (status: QuoteStatus) => {
    if (!quoteDetail) return;

    setSaving(true);

    try {
      await api.patch(`/quotes/${quoteDetail.id}/status`, { status });

      toast.success("Estado actualizado correctamente.");

      setQuotes((prev) =>
        prev.map((quote) =>
          quote.id === quoteDetail.id ? { ...quote, status } : quote
        )
      );

      setOpenView(false);
      setQuoteDetail(null);

      await getQuotes();
    } catch (error: any) {
      toast.error(
        getApiErrorMessage(error, "No se pudo actualizar el estado.")
      );
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!quoteToDelete) return;

    setDeleting(true);

    toast.loading("Eliminando cotización...", {
      id: "delete-quote",
    });

    try {
      await api.delete(`/quotes/${quoteToDelete.id}`);

      toast.success("Cotización eliminada correctamente.", {
        id: "delete-quote",
      });

      setOpenDelete(false);
      setQuoteToDelete(null);

      await getQuotes();
    } catch (error: any) {
      toast.error(
        getApiErrorMessage(error, "No se pudo eliminar la cotización."),
        { id: "delete-quote" }
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <Layout
      title="Cotizaciones"
      subtitle="Genera y administra cotizaciones para tus clientes"
    >
      <div className="mb-6 flex justify-end">
        <Button onClick={openCreateModal}>
          <Plus className="mr-2 h-4 w-4" />
          Nueva cotización
        </Button>
      </div>

      <QuotesTable
        quotes={quotes}
        search={search}
        setSearch={setSearch}
        statusFilter={statusFilter}
        setStatusFilter={setStatusFilter}
        loading={loading}
        page={page}
        totalPages={totalPages}
        setPage={setPage}
        onView={openViewModal}
        onDelete={openDeleteModal}
      />

      <QuoteFormDialog
        open={open}
        setOpen={setOpen}
        form={form}
        setForm={setForm}
        clients={clients}
        products={products}
        saving={saving}
        onSubmit={handleSubmit}
      />

      <ViewQuoteDialog
        open={openView}
        setOpen={setOpenView}
        quote={quoteDetail}
        saving={saving}
        onUpdateStatus={handleUpdateStatus}
      />

      <DeleteQuoteDialog
        open={openDelete}
        setOpen={setOpenDelete}
        quote={quoteToDelete}
        deleting={deleting}
        onConfirm={handleConfirmDelete}
      />
    </Layout>
  );
}

export default Quotes;