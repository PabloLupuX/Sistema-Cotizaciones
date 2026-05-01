import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Plus } from "lucide-react";

import Layout from "@/components/layout/Layout";
import api from "@/api/axios";
import { Button } from "@/components/ui/button";

import type { Product, ProductForm } from "./types";
import { initialProductForm } from "./types";

import ProductsTable from "./components/ProductsTable";
import ProductFormDialog from "./components/ProductFormDialog";
import DeleteProductDialog from "./components/DeleteProductDialog";

function Products() {
  const [products, setProducts] = useState<Product[]>([]);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [productToDelete, setProductToDelete] = useState<Product | null>(null);

  const [form, setForm] = useState<ProductForm>(initialProductForm);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const firstFilterRender = useRef(true);
  const isFirstLoad = useRef(true);

  const [open, setOpen] = useState(false);
  const [openDelete, setOpenDelete] = useState(false);

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const getApiErrorMessage = (error: any, fallback: string) => {
    return error?.response?.data?.message || error?.response?.data?.title || fallback;
  };

  const getProducts = async (currentPage = page) => {
    if (isFirstLoad.current) {
      setLoading(true);
    }

    try {
      const response = await api.get("/products", {
        params: {
          search: search || undefined,
          page: currentPage,
          perPage: 10,
          isActive:
            statusFilter === "active"
              ? true
              : statusFilter === "inactive"
              ? false
              : undefined,
        },
      });

      setProducts(response.data?.data ?? []);
      setTotalPages(response.data?.totalPages ?? 1);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
      toast.error(
        getApiErrorMessage(
          error,
          "No se pudieron cargar los productos o servicios."
        )
      );
    } finally {
      setLoading(false);
      isFirstLoad.current = false;
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    getProducts(page);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  useEffect(() => {
    if (firstFilterRender.current) {
      firstFilterRender.current = false;
      return;
    }

    const timer = setTimeout(() => {
      if (page === 1) {
        getProducts(1);
      } else {
        setPage(1);
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [search, statusFilter]);

  const openCreateModal = () => {
    setEditingProduct(null);
    setForm(initialProductForm);
    setOpen(true);
  };

  const openEditModal = (product: Product) => {
    setEditingProduct(product);

    setForm({
      name: product.name,
      description: product.description ?? "",
      type: product.type,
      unit: product.unit,
      basePrice: product.basePrice,
      sku: product.sku ?? "",
      isActive: product.isActive,
    });

    setOpen(true);
  };

  const openDeleteModal = (product: Product) => {
    setProductToDelete(product);
    setOpenDelete(true);
  };

  const handleSubmit = async () => {
    if (!form.name.trim()) {
      toast.error("Ingrese el nombre del producto o servicio.");
      return;
    }

    if (!form.unit.trim()) {
      toast.error("Seleccione una unidad.");
      return;
    }

    if (Number(form.basePrice) < 0) {
      toast.error("El precio base no puede ser negativo.");
      return;
    }

    setSaving(true);

    toast.loading(
      editingProduct
        ? "Actualizando producto o servicio..."
        : "Creando producto o servicio...",
      { id: "save-product" }
    );

    try {
      const payload = {
        name: form.name.trim(),
        description: form.description.trim(),
        type: form.type,
        unit: form.unit.trim(),
        basePrice: Number(form.basePrice),
        sku: form.sku.trim(),
        isActive: form.isActive,
      };

      if (editingProduct) {
        await api.put(`/products/${editingProduct.id}`, payload);
        toast.success("Producto o servicio actualizado correctamente.", {
          id: "save-product",
        });
      } else {
        await api.post("/products", payload);
        toast.success("Producto o servicio creado correctamente.", {
          id: "save-product",
        });
      }

      setOpen(false);
      setEditingProduct(null);
      setForm(initialProductForm);

      await getProducts(page);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } catch (error: any) {
      toast.error(
        getApiErrorMessage(error, "No se pudo guardar el producto o servicio."),
        { id: "save-product" }
      );
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async () => {
  if (!productToDelete) return;

  setDeleting(true);

  toast.loading("Actualizando estado...", { id: "toggle-product" });

  try {
    await api.patch(`/products/${productToDelete.id}/toggle-active`);

    toast.success("Estado actualizado correctamente.", {
      id: "toggle-product",
    });

    setOpenDelete(false);
    setProductToDelete(null);

    await getProducts(page);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } catch (error: any) {
    toast.error(
      getApiErrorMessage(error, "No se pudo actualizar el estado."),
      { id: "toggle-product" }
    );
  } finally {
    setDeleting(false);
  }
};

  const handledDelete = async () => {
  if (!productToDelete) return;

  setDeleting(true);

  toast.loading("Eliminando producto...", { id: "delete-product" });

  try {
    await api.delete(`/products/${productToDelete.id}/hard`);

    toast.success("Producto eliminado permanentemente.", {
      id: "delete-product",
    });

    setOpenDelete(false);
    setProductToDelete(null);

    await getProducts(page);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } catch (error: any) {
    toast.error(
      getApiErrorMessage(error, "No se pudo eliminar el producto."),
      { id: "delete-product" }
    );
  } finally {
    setDeleting(false);
  }
};

  return (
    <Layout
      title="Productos y servicios"
      subtitle="Catálogo base para generar cotizaciones"
    >
      <div className="mb-6 flex justify-end">
        <Button onClick={openCreateModal}>
          <Plus className="mr-2 h-4 w-4" />
          Nuevo producto/servicio
        </Button>
      </div>

      <ProductsTable
        products={products}
        search={search}
        setSearch={setSearch}
        statusFilter={statusFilter}
        setStatusFilter={setStatusFilter}
        loading={loading}
        page={page}
        totalPages={totalPages}
        setPage={setPage}
        onEdit={openEditModal}
        onDelete={openDeleteModal}
      />

      <ProductFormDialog
        open={open}
        setOpen={setOpen}
        editingProduct={editingProduct}
        form={form}
        setForm={setForm}
        saving={saving}
        onSubmit={handleSubmit}
      />

      <DeleteProductDialog
        open={openDelete}
        setOpen={setOpenDelete}
        product={productToDelete}
        deleting={deleting}
        onToggle={handleToggleActive}
        onDelete={handledDelete}
      />
    </Layout>
  );
}

export default Products;