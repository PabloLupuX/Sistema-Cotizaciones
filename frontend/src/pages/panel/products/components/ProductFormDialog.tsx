import type { Product, ProductForm, ProductType } from "../types";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Props = {
  open: boolean;
  setOpen: (open: boolean) => void;
  editingProduct: Product | null;
  form: ProductForm;
  setForm: React.Dispatch<React.SetStateAction<ProductForm>>;
  saving: boolean;
  onSubmit: () => void;
};

function ProductFormDialog({
  open,
  setOpen,
  editingProduct,
  form,
  setForm,
  saving,
  onSubmit,
}: Props) {
  const handleChange = (
    field: keyof ProductForm,
    value: string | number | boolean
  ) => {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="w-[92vw] !max-w-[950px] rounded-3xl p-0">
        <div className="max-h-[88vh] overflow-y-auto">
          <div className="border-b px-10 py-7">
            <DialogHeader>
              <DialogTitle className="text-2xl font-bold">
                {editingProduct
                  ? "Editar producto o servicio"
                  : "Nuevo producto o servicio"}
              </DialogTitle>

              <DialogDescription className="text-sm">
                Completa los datos del catálogo base para usarlo en tus
                cotizaciones.
              </DialogDescription>
            </DialogHeader>
          </div>

          <div className="grid gap-6 px-10 py-7 md:grid-cols-3">
            <div className="space-y-2 md:col-span-2">
              <label className="text-sm font-medium">Nombre</label>
              <Input
                value={form.name}
                onChange={(e) => handleChange("name", e.target.value)}
                placeholder="Ej: Instalación de cámara"
                className="h-12"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">SKU / Código</label>
              <Input
                value={form.sku}
                onChange={(e) => handleChange("sku", e.target.value)}
                placeholder="Ej: SERV-CAM-001"
                className="h-12"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Tipo</label>
              <select
                value={form.type}
                onChange={(e) =>
                  handleChange("type", e.target.value as ProductType)
                }
                className="h-12 w-full rounded-md border border-input bg-background px-3 text-sm outline-none"
              >
                <option value="Product">Producto</option>
                <option value="Service">Servicio</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Unidad</label>
              <select
                value={form.unit}
                onChange={(e) => handleChange("unit", e.target.value)}
                className="h-12 w-full rounded-md border border-input bg-background px-3 text-sm outline-none"
              >
                <option value="unidad">Unidad</option>
                <option value="servicio">Servicio</option>
                <option value="kg">Kilogramo</option>
                <option value="metro">Metro</option>
                <option value="m2">Metro cuadrado</option>
                <option value="hora">Hora</option>
                <option value="día">Día</option>
                <option value="paquete">Paquete</option>
                <option value="litro">Litro</option>
                <option value="caja">Caja</option>
                <option value="bolsa">Bolsa</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Precio base</label>
              <Input
                type="number"
                min="0"
                step="0.01"
                value={form.basePrice}
                onChange={(e) =>
                  handleChange("basePrice", Number(e.target.value))
                }
                placeholder="0.00"
                className="h-12"
              />
            </div>

            {editingProduct && (
              <div className="space-y-2">
                <label className="text-sm font-medium">Estado</label>
                <select
                  value={form.isActive ? "true" : "false"}
                  onChange={(e) =>
                    handleChange("isActive", e.target.value === "true")
                  }
                  className="h-12 w-full rounded-md border border-input bg-background px-3 text-sm outline-none"
                >
                  <option value="true">Activo</option>
                  <option value="false">Inactivo</option>
                </select>
              </div>
            )}

            <div className="space-y-2 md:col-span-3">
              <label className="text-sm font-medium">Descripción</label>
              <textarea
                value={form.description}
                onChange={(e) => handleChange("description", e.target.value)}
                placeholder="Descripción del producto o servicio"
                className="min-h-36 w-full resize-none rounded-md border border-input bg-background px-3 py-3 text-sm outline-none"
              />
            </div>
          </div>

          <div className="sticky bottom-0 flex justify-end gap-3 border-t bg-background px-10 py-5">
            <Button
              type="button"
              variant="outline"
              disabled={saving}
              onClick={() => setOpen(false)}
            >
              Cancelar
            </Button>

            <Button type="button" disabled={saving} onClick={onSubmit}>
              {saving
                ? "Guardando..."
                : editingProduct
                ? "Actualizar"
                : "Guardar"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default ProductFormDialog;