import { useEffect, useRef, useState } from "react";
import type { Client, ClientForm, ClientType, DocumentType } from "../types";
import api from "@/api/axios";
import { toast } from "sonner";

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
  editingClient: Client | null;
  form: ClientForm;
  setForm: React.Dispatch<React.SetStateAction<ClientForm>>;
  saving: boolean;
  onSubmit: () => void;
};

function ClientFormDialog({
  open,
  setOpen,
  editingClient,
  form,
  setForm,
  saving,
  onSubmit,
}: Props) {
  const [consulting, setConsulting] = useState(false);
  const lastConsultedRef = useRef("");

  const handleChange = (field: keyof ClientForm, value: string) => {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };
const [hasUserEditedDoc, setHasUserEditedDoc] = useState(false);
  const handleClientTypeChange = (value: ClientType) => {
    lastConsultedRef.current = "";

    setForm((prev) => ({
      ...prev,
      clientType: value,
      documentType: value === "PERSON" ? "DNI" : "RUC",
      documentNumber: "",
      firstName: "",
      lastName: "",
      businessName: "",
      tradeName: "",
      address: "",
    }));
  };

  const consultarDocumento = async (documentNumber: string) => {
    if (form.documentType === "CE") return;

    const key = `${form.documentType}-${documentNumber}`;

    if (lastConsultedRef.current === key) return;

    try {
      setConsulting(true);
      lastConsultedRef.current = key;

      const endpoint =
        form.documentType === "DNI"
          ? `/consultas/dni/${documentNumber}`
          : `/consultas/ruc/${documentNumber}`;

      const response = await api.get(endpoint);
      const data = response.data.data;

      if (form.documentType === "DNI") {
        setForm((prev) => ({
          ...prev,
          clientType: "PERSON",
          documentType: "DNI",
          documentNumber,
          firstName: data.nombres ?? "",
          lastName: data.apellidos ?? "",
        }));

        toast.success("Datos del DNI cargados correctamente");
      }

      if (form.documentType === "RUC") {
        setForm((prev) => ({
          ...prev,
          clientType: "COMPANY",
          documentType: "RUC",
          documentNumber,
          businessName: data.nombre_o_razon_social ?? "",
          tradeName: data.trade_name ?? "",
          address: data.direccion_completa || data.direccion || "",
        }));

        toast.success("Datos del RUC cargados correctamente");
      }
    } catch (error: any) {
      toast.error(
        error.response?.data?.message ?? "No se pudo consultar el documento"
      );
    } finally {
      setConsulting(false);
    }
  };

useEffect(() => {
  if (!open) return;

  const documentNumber = form.documentNumber.trim();

  // 🚫 Si es edición y el usuario NO ha cambiado el documento → no consultar
  if (editingClient && !hasUserEditedDoc) return;

  if (form.documentType === "DNI" && documentNumber.length === 8) {
    const timer = setTimeout(() => {
      consultarDocumento(documentNumber);
    }, 400);

    return () => clearTimeout(timer);
  }

  if (form.documentType === "RUC" && documentNumber.length === 11) {
    const timer = setTimeout(() => {
      consultarDocumento(documentNumber);
    }, 400);

    return () => clearTimeout(timer);
  }

  if (
    (form.documentType === "DNI" && documentNumber.length < 8) ||
    (form.documentType === "RUC" && documentNumber.length < 11)
  ) {
    lastConsultedRef.current = "";
  }
}, [form.documentNumber, form.documentType, editingClient, hasUserEditedDoc, open]);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="w-[92vw] !max-w-[950px] rounded-3xl p-0">
        <div className="max-h-[88vh] overflow-y-auto">
          <div className="border-b px-10 py-7">
            <DialogHeader>
              <DialogTitle className="text-2xl font-bold">
                {editingClient ? "Editar cliente" : "Nuevo cliente"}
              </DialogTitle>

              <DialogDescription className="text-sm">
                Registra clientes como personas naturales o empresas para usarlos
                en tus cotizaciones.
              </DialogDescription>
            </DialogHeader>
          </div>

          <div className="grid gap-6 px-10 py-7 md:grid-cols-3">
            <div className="space-y-2">
              <label className="text-sm font-medium">Tipo de cliente</label>
              <select
                value={form.clientType}
                onChange={(e) =>
                  handleClientTypeChange(e.target.value as ClientType)
                }
                className="h-12 w-full rounded-md border border-input bg-background px-3 text-sm outline-none"
              >
                <option value="PERSON">Persona</option>
                <option value="COMPANY">Empresa</option>
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Tipo de documento</label>
              <select
                value={form.documentType}
                onChange={(e) => {
                  lastConsultedRef.current = "";
                  handleChange("documentType", e.target.value as DocumentType);
                  handleChange("documentNumber", "");
                }}
                className="h-12 w-full rounded-md border border-input bg-background px-3 text-sm outline-none"
              >
                {form.clientType === "PERSON" ? (
                  <>
                    <option value="DNI">DNI</option>
                    <option value="CE">Carnet de extranjería</option>
                  </>
                ) : (
                  <option value="RUC">RUC</option>
                )}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">
                Nro. documento{" "}
                {consulting && (
                  <span className="text-xs text-muted-foreground">
                    consultando...
                  </span>
                )}
              </label>

              <Input
  value={form.documentNumber}
  onChange={(e) => {
    setHasUserEditedDoc(true); 
    handleChange(
      "documentNumber",
      e.target.value.replace(/\D/g, "")
    );
  }}
  maxLength={form.documentType === "RUC" ? 11 : 8}
  placeholder={
    form.clientType === "PERSON"
      ? "Ej: 12345678"
      : "Ej: 20123456789"
  }
  className="h-12"
/>
            </div>

            {form.clientType === "PERSON" && (
              <>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Nombres</label>
                  <Input
                    value={form.firstName}
                    onChange={(e) => handleChange("firstName", e.target.value)}
                    placeholder="Ej: Juan Carlos"
                    className="h-12"
                  />
                </div>

                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-medium">Apellidos</label>
                  <Input
                    value={form.lastName}
                    onChange={(e) => handleChange("lastName", e.target.value)}
                    placeholder="Ej: Pérez Ramírez"
                    className="h-12"
                  />
                </div>
              </>
            )}

            {form.clientType === "COMPANY" && (
              <>
                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-medium">Razón social</label>
                  <Input
                    value={form.businessName}
                    onChange={(e) =>
                      handleChange("businessName", e.target.value)
                    }
                    placeholder="Ej: Comercial ABC S.A.C."
                    className="h-12"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">
                    Nombre comercial
                  </label>
                  <Input
                    value={form.tradeName}
                    onChange={(e) => handleChange("tradeName", e.target.value)}
                    placeholder="Ej: Comercial ABC"
                    className="h-12"
                  />
                </div>
              </>
            )}

            <div className="space-y-2">
              <label className="text-sm font-medium">Teléfono</label>
              <Input
                value={form.phone}
                onChange={(e) =>
                  handleChange("phone", e.target.value.replace(/\D/g, ""))
                }
                placeholder="Ej: 987654321"
                className="h-12"
              />
            </div>

            <div className="space-y-2 md:col-span-2">
              <label className="text-sm font-medium">Correo electrónico</label>
              <Input
                type="email"
                value={form.email}
                onChange={(e) => handleChange("email", e.target.value)}
                placeholder="Ej: cliente@correo.com"
                className="h-12"
              />
            </div>

            <div className="space-y-2 md:col-span-3">
              <label className="text-sm font-medium">Dirección</label>
              <textarea
                value={form.address}
                onChange={(e) => handleChange("address", e.target.value)}
                placeholder="Dirección fiscal o domicilio del cliente"
                className="min-h-28 w-full resize-none rounded-md border border-input bg-background px-3 py-3 text-sm outline-none"
              />
            </div>
          </div>

          <div className="sticky bottom-0 flex justify-end gap-3 border-t bg-background px-10 py-5">
            <Button
              type="button"
              variant="outline"
              disabled={saving || consulting}
              onClick={() => setOpen(false)}
            >
              Cancelar
            </Button>

            <Button
              type="button"
              disabled={saving || consulting}
              onClick={onSubmit}
            >
              {saving
                ? "Guardando..."
                : consulting
                ? "Consultando..."
                : editingClient
                ? "Actualizar"
                : "Guardar"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default ClientFormDialog;