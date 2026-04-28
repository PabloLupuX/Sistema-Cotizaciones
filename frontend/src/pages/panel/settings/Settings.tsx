import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { Building2, Save, Pencil } from "lucide-react";

import Layout from "@/components/layout/Layout";
import api from "@/api/axios";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

import {
    initialCompanySettingForm,
    type CompanySettingForm,
} from "./types";

function Settings() {
    const [form, setForm] = useState<CompanySettingForm>(
        initialCompanySettingForm
    );

    const [settingId, setSettingId] = useState<number | null>(null);
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [consulting, setConsulting] = useState(false);

    const lastConsultedRucRef = useRef("");
    const [isEditing, setIsEditing] = useState(false);
    const getApiErrorMessage = (error: any, fallback: string) => {
        return (
            error?.response?.data?.message ||
            error?.response?.data?.title ||
            fallback
        );
    };

    const handleChange = (
        field: keyof CompanySettingForm,
        value: string | number
    ) => {
        setForm((prev) => ({
            ...prev,
            [field]: value,
        }));
    };

const loadSettings = async () => {
  try {
    setLoading(true);

    const response = await api.get("/company-settings");
    const data = response.data;

    // 🔥 DEFAULTS CENTRALIZADOS
    const defaultQuoteTerms =
      "La presente cotización tiene una validez según el plazo indicado. Los precios están expresados en moneda declarada e incluyen los impuestos correspondientes, salvo indicación contraria. La entrega del producto o servicio se realizará previa coordinación y confirmación de disponibilidad. Cualquier modificación en cantidades, alcance o condiciones podrá generar una actualización de la cotización.";

    const defaultFooterText =
      "Gracias por confiar en nosotros. Para mayor información o confirmación de esta cotización, puede comunicarse con nuestros canales de atención.";

    // SI NO HAY DATA → SETEAR DEFAULTS
    if (!data) {
      setForm({
        ...initialCompanySettingForm,
        quoteTerms: defaultQuoteTerms,
        footerText: defaultFooterText,
      });
      return;
    }

    // SI HAY DATA → USAR + FALLBACK
    setSettingId(data.id);

    setForm({
      ruc: data.ruc ?? "",
      businessName: data.businessName ?? "",
      tradeName: data.tradeName ?? "",
      address: data.address ?? "",
      department: data.department ?? "",
      province: data.province ?? "",
      district: data.district ?? "",
      phone: data.phone ?? "",
      cellphone: data.cellphone ?? "",
      email: data.email ?? "",
      website: data.website ?? "",
      quoteValidDays: data.quoteValidDays ?? 7,
      quoteTerms: data.quoteTerms || defaultQuoteTerms,
      footerText: data.footerText || defaultFooterText,
      logoUrl: data.logoUrl ?? "",
    });

    lastConsultedRucRef.current = data.ruc ?? "";
  } catch (error: any) {
    toast.error(
      getApiErrorMessage(error, "No se pudo cargar la configuración.")
    );
  } finally {
    setLoading(false);
  }
};

    const consultarRuc = async (ruc: string) => {
        if (lastConsultedRucRef.current === ruc) return;

        try {
            setConsulting(true);
            lastConsultedRucRef.current = ruc;

            const response = await api.get(`/consultas/ruc/${ruc}`);
            const data = response.data?.data;

            setForm((prev) => ({
                ...prev,
                ruc,
                businessName: data.nombre_o_razon_social ?? "",
                tradeName: data.trade_name ?? "",
                address: data.direccion_completa || data.direccion || "",
                department: data.departamento ?? "",
                province: data.provincia ?? "",
                district: data.distrito ?? "",
            }));

            toast.success("Datos del RUC cargados correctamente.");
        } catch (error: any) {
            toast.error(getApiErrorMessage(error, "No se pudo consultar el RUC."));
        } finally {
            setConsulting(false);
        }
    };

    useEffect(() => {
        loadSettings();
    }, []);

    useEffect(() => {
        const ruc = form.ruc.trim();

        if (ruc.length === 11) {
            const timer = setTimeout(() => {
                consultarRuc(ruc);
            }, 500);

            return () => clearTimeout(timer);
        }

        if (ruc.length < 11) {
            lastConsultedRucRef.current = "";
        }
    }, [form.ruc]);

    const handleSubmit = async () => {
        if (!form.ruc.trim()) {
            toast.error("Ingrese el RUC de la empresa.");
            return;
        }

        if (form.ruc.trim().length !== 11) {
            toast.error("El RUC debe tener 11 dígitos.");
            return;
        }

        if (!form.businessName.trim()) {
            toast.error("Ingrese la razón social.");
            return;
        }

        if (Number(form.quoteValidDays) <= 0) {
            toast.error("Los días de validez deben ser mayor a 0.");
            return;
        }

        try {
            setSaving(true);

            const payload = {
                ruc: form.ruc.trim(),
                businessName: form.businessName.trim(),
                tradeName: form.tradeName.trim(),
                address: form.address.trim(),
                department: form.department.trim(),
                province: form.province.trim(),
                district: form.district.trim(),
                phone: form.phone.trim(),
                cellphone: form.cellphone.trim(),
                email: form.email.trim(),
                website: form.website.trim(),
                quoteValidDays: Number(form.quoteValidDays),
                quoteTerms: form.quoteTerms.trim(),
                footerText: form.footerText.trim(),
                logoUrl: form.logoUrl.trim(),
            };

            const response = await api.post("/company-settings/save", payload);

            setSettingId(response.data?.data?.id ?? settingId);

            toast.success(
                response.data?.message ?? "Configuración guardada correctamente."
            );
            setIsEditing(false);
        } catch (error: any) {
            toast.error(
                getApiErrorMessage(error, "No se pudo guardar la configuración.")
            );
        } finally {
            setSaving(false);
        }
    };

    return (
        <Layout
            title="Configuración"
            subtitle="Datos de la empresa para cotizaciones y documentos"
        >
            <div className="rounded-3xl border bg-card">
                <div className="flex items-center justify-between border-b px-8 py-6">

                    <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-muted">
                            <Building2 className="h-5 w-5" />
                        </div>

                        <div>
                            <h2 className="text-lg font-semibold">Datos de la empresa</h2>
                            <p className="text-sm text-muted-foreground">
                                Estos datos se mostrarán en las cotizaciones.
                            </p>
                        </div>
                    </div>

                    <Button
                        size="sm"
                        variant={isEditing ? "outline" : "secondary"}
                        onClick={() => setIsEditing((value) => !value)}
                        disabled={loading || saving}
                    >
                        <Pencil className="mr-2 h-4 w-4" />
                        {isEditing ? "Cancelar edición" : "Editar"}
                    </Button>

                </div>

                <div className="grid gap-6 px-8 py-7 md:grid-cols-3">
                    <div className="space-y-2">
                        <label className="text-sm font-medium">
                            RUC{" "}
                            {consulting && (
                                <span className="text-xs text-muted-foreground">
                                    consultando...
                                </span>
                            )}
                        </label>

                        <Input
                            value={form.ruc}
                            disabled={loading || !isEditing}
                            maxLength={11}
                            onChange={(e) =>
                                handleChange("ruc", e.target.value.replace(/\D/g, ""))
                            }
                            placeholder="Ej: 20123456789"
                            className="h-12"
                        />
                    </div>

                    <div className="space-y-2 md:col-span-2">
                        <label className="text-sm font-medium">Razón social</label>
                        <Input
                            value={form.businessName}
                            disabled={loading || !isEditing}
                            onChange={(e) => handleChange("businessName", e.target.value)}
                            placeholder="Ej: Empresa ABC S.A.C."
                            className="h-12"
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium">Nombre comercial</label>
                        <Input
                            value={form.tradeName}
                            disabled={loading || !isEditing}
                            onChange={(e) => handleChange("tradeName", e.target.value)}
                            placeholder="Ej: ABC"
                            className="h-12"
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium">Departamento</label>
                        <Input
                            value={form.department}
                            disabled={loading || !isEditing}
                            onChange={(e) => handleChange("department", e.target.value)}
                            placeholder="Ej: Piura"
                            className="h-12"
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium">Provincia</label>
                        <Input
                            value={form.province}
                            disabled={loading || !isEditing}
                            onChange={(e) => handleChange("province", e.target.value)}
                            placeholder="Ej: Piura"
                            className="h-12"
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium">Distrito</label>
                        <Input
                            value={form.district}
                            disabled={loading || !isEditing}
                            onChange={(e) => handleChange("district", e.target.value)}
                            placeholder="Ej: Castilla"
                            className="h-12"
                        />
                    </div>

                    <div className="space-y-2 md:col-span-2">
                        <label className="text-sm font-medium">Dirección</label>
                        <Input
                            value={form.address}
                            disabled={loading || !isEditing}
                            onChange={(e) => handleChange("address", e.target.value)}
                            placeholder="Dirección fiscal de la empresa"
                            className="h-12"
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium">Días de validez</label>
                        <Input
                            type="number"
                            value={form.quoteValidDays}
                            disabled={loading || !isEditing}
                            onChange={(e) =>
                                handleChange("quoteValidDays", Number(e.target.value))
                            }
                            className="h-12"
                            min={1}
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium">Teléfono</label>
                        <Input
                            value={form.phone}
                            disabled={loading || !isEditing}
                            onChange={(e) =>
                                handleChange("phone", e.target.value.replace(/\D/g, ""))
                            }
                            placeholder="Ej: 073123456"
                            className="h-12"
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium">Celular / WhatsApp</label>
                        <Input
                            value={form.cellphone}
                            disabled={loading || !isEditing}
                            onChange={(e) =>
                                handleChange("cellphone", e.target.value.replace(/\D/g, ""))
                            }
                            placeholder="Ej: 987654321"
                            className="h-12"
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium">Correo</label>
                        <Input
                            type="email"
                            value={form.email}
                            disabled={loading || !isEditing}
                            onChange={(e) => handleChange("email", e.target.value)}
                            placeholder="empresa@correo.com"
                            className="h-12"
                        />
                    </div>

                    <div className="space-y-2 md:col-span-2">
                        <label className="text-sm font-medium">Página web</label>
                        <Input
                            value={form.website}
                            disabled={loading || !isEditing}
                            onChange={(e) => handleChange("website", e.target.value)}
                            placeholder="https://miempresa.com"
                            className="h-12"
                        />
                    </div>

                    <div className="space-y-2 md:col-span-1">
                        <label className="text-sm font-medium">Logo URL</label>
                        <Input
                            value={form.logoUrl}
                            disabled={loading || !isEditing}
                            onChange={(e) => handleChange("logoUrl", e.target.value)}
                            placeholder="https://..."
                            className="h-12"
                        />
                    </div>

                    <div className="space-y-2 md:col-span-3">
                        <label className="text-sm font-medium">
                            Términos de cotización
                        </label>
                        <textarea
                            value={form.quoteTerms}
                            disabled={loading || !isEditing}
                            onChange={(e) => handleChange("quoteTerms", e.target.value)}
                            placeholder="Ej: Precios sujetos a variación, entrega previa coordinación..."
                            className="min-h-28 w-full resize-none rounded-md border border-input bg-background px-3 py-3 text-sm outline-none"
                        />
                    </div>

                    <div className="space-y-2 md:col-span-3">
                        <label className="text-sm font-medium">Texto de pie de página</label>
                        <textarea
                            value={form.footerText}
                            disabled={loading || !isEditing}
                            onChange={(e) => handleChange("footerText", e.target.value)}
                            placeholder="Ej: Gracias por confiar en nosotros."
                            className="min-h-24 w-full resize-none rounded-md border border-input bg-background px-3 py-3 text-sm outline-none"
                        />
                    </div>
                </div>

                <div className="flex justify-end border-t px-8 py-5">
                    <Button
                        onClick={handleSubmit}
                        disabled={saving || consulting || loading || !isEditing}
                    >
                        <Save className="mr-2 h-4 w-4" />
                        {saving ? "Guardando..." : "Guardar configuración"}
                    </Button>
                </div>
            </div>
        </Layout>
    );
}

export default Settings;