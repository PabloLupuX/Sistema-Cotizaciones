import { useState } from "react";
import { toast } from "sonner";
import api from "@/api/axios";
import { Eye, EyeOff } from "lucide-react";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import type { User, UserForm, Role } from "../types";

type Props = {
  open: boolean;
  setOpen: (value: boolean) => void;
  editingUser: User | null;
  form: UserForm;
  setForm: React.Dispatch<React.SetStateAction<UserForm>>;
  roles: Role[];
  saving: boolean;
  onSubmit: () => void;
};

const documentTypes = [
  { value: "DNI", label: "DNI" },
  { value: "RUC", label: "RUC" },
  { value: "CE", label: "Carné de extranjería" },
  { value: "PASS", label: "Pasaporte" },
  { value: "N/A", label: "Otros" },
];

/*function toPascalCase(value: string) {
  return value.charAt(0).toUpperCase() + value.slice(1).toLowerCase();
}*/

function generateUsername(name: string, birthDate: string) {
  const cleanName = name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/,/g, "")
    .replace(/[^a-zA-Z\s]/g, "")
    .trim()
    .toUpperCase();

  const parts = cleanName.split(/\s+/).filter(Boolean);

  if (parts.length < 3) return "";

  const primerApellido = parts[0];          
  const segundoApellido = parts[1];         
  const primerNombre = parts[2];            

  const day = birthDate
    ? (birthDate.split("-")[2] ?? birthDate.split("/")[2] ?? "")
    : "";

  const initial = primerNombre.charAt(0);           
  const ap1 = primerApellido;                       
  const ap2ini = segundoApellido.substring(0, 2);   
  const birthDay = day.padStart(2, "0");            

  return `${initial}${ap1}${ap2ini}${birthDay}`;    
}

function UserFormDialog({
  open,
  setOpen,
  editingUser,
  form,
  setForm,
  roles,
  saving,
  onSubmit,
}: Props) {
  const isMainAdmin = editingUser?.id === 1;

  const [consulting, setConsulting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  /*const handleNameChange = (value: string) => {
    setForm((prev) => ({
      ...prev,
      name: value,
      username: generateUsername(value),
    }));
  };*/

  const handleDocumentChange = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    let value = e.target.value;

    if (form.documentType === "DNI" || form.documentType === "RUC") {
      value = value.replace(/\D/g, "");
    } else {
      value = value.toUpperCase();
    }

    setForm((prev) => ({
      ...prev,
      documentNumber: value,
    }));

    if (form.documentType === "DNI" && value.length === 8) {
      await consultarDocumento("dni", value);
    }

    if (form.documentType === "RUC" && value.length === 11) {
      await consultarDocumento("ruc", value);
    }
  };

  const consultarDocumento = async (type: "dni" | "ruc", number: string) => {
    setConsulting(true);

    try {
      const response = await api.get(`/consultas/${type}/${number}`);

      if (!response.data?.success) {
        toast.error("No se encontraron datos del documento.");
        return;
      }

      const data = response.data.data;

      if (type === "dni") {
        const fullName = data.nombre_completo ?? "";

        setForm((prev) => ({
          ...prev,
          name: fullName || prev.name,
          username: fullName
            ? generateUsername(fullName, data.fecha_nacimiento ?? prev.birthDate)
            : prev.username,
          birthDate: data.fecha_nacimiento ?? prev.birthDate,
        }));

        toast.success("Datos del DNI encontrados.");
      }

      if (type === "ruc") {
        const businessName = data.nombre_o_razon_social ?? "";

        setForm((prev) => ({
          ...prev,
          name: businessName || prev.name,
          username: businessName
            ? generateUsername(businessName, prev.birthDate)
            : prev.username,
        }));

        toast.success("Datos del RUC encontrados.");
      }
    } catch (error) {
      console.error("Error al consultar documento", error);
      toast.error("No se pudo consultar el documento.");
    } finally {
      setConsulting(false);
    }
  };

  const handleDocumentTypeChange = (value: string) => {
    setForm({
      ...form,
      documentType: value,
      documentNumber: "",
      name: "",
      username: "",
      birthDate: "",
    });
  };

  const validateForm = () => {
    if (!form.name.trim()) {
      toast.error("Ingrese el nombre completo.");
      return false;
    }

    if (!form.documentType.trim()) {
      toast.error("Seleccione el tipo de documento.");
      return false;
    }

    if (!form.documentNumber.trim()) {
      toast.error("Ingrese el número de documento.");
      return false;
    }

    if (form.documentType === "DNI" && form.documentNumber.length !== 8) {
      toast.error("El DNI debe tener 8 dígitos.");
      return false;
    }

    if (form.documentType === "RUC" && form.documentNumber.length !== 11) {
      toast.error("El RUC debe tener 11 dígitos.");
      return false;
    }

    if (!form.username.trim()) {
      toast.error("El usuario no pudo generarse. Verifique el nombre.");
      return false;
    }

    if (!form.email.trim()) {
      toast.error("Ingrese el correo electrónico.");
      return false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(form.email)) {
      toast.error("Ingrese un correo electrónico válido.");
      return false;
    }

    if (!editingUser && !form.password.trim()) {
      toast.error("Ingrese la contraseña.");
      return false;
    }

    if (form.password.trim() && form.password.length < 6) {
      toast.error("La contraseña debe tener al menos 6 caracteres.");
      return false;
    }

    if (!form.roleId) {
      toast.error("Seleccione un rol.");
      return false;
    }

    return true;
  };

const handleSubmit = () => {
  if (!validateForm()) return;

  toast.loading(editingUser ? "Actualizando usuario..." : "Guardando usuario...", {
    id: "save-user",
  });

  onSubmit();
};

  const maxLength =
    form.documentType === "DNI" ? 8 : form.documentType === "RUC" ? 11 : 20;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>
            {editingUser ? "Editar usuario" : "Nuevo usuario"}
          </DialogTitle>

          <DialogDescription>
            Primero registra los datos personales y luego los datos de acceso.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          <section className="space-y-4">
            <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200">
              Datos personales
            </h3>

            <div className="grid gap-4 sm:grid-cols-2">

              {/* 1️⃣ Tipo documento — PRIMERO */}
              <div className="space-y-2">
                <Label>Tipo documento</Label>
                <Select
                  value={form.documentType}
                  onValueChange={handleDocumentTypeChange}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Selecciona documento" />
                  </SelectTrigger>

                  <SelectContent>
                    {documentTypes.map((type) => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Número documento</Label>
                <Input
                  value={form.documentNumber}
                  maxLength={maxLength}
                  inputMode={
                    form.documentType === "DNI" || form.documentType === "RUC"
                      ? "numeric"
                      : "text"
                  }
                  placeholder={
                    form.documentType === "DNI"
                      ? "Ingrese 8 dígitos"
                      : form.documentType === "RUC"
                      ? "Ingrese 11 dígitos"
                      : "Ingrese documento"
                  }
                  onChange={handleDocumentChange}
                />

                {consulting && (
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Consultando datos...
                  </p>
                )}
              </div>

              {/* Nombre — TERCERO, solo lectura */}
              <div className="space-y-2 sm:col-span-2">
                <Label>Nombre completo</Label>
                <Input
                  value={form.name}
                  readOnly                                          // ← no editable
                  className="bg-slate-100 dark:bg-slate-900"       // ← mismo estilo que username
                />
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  El nombre se completa automáticamente al consultar el documento.
                </p>
              </div>

              {/*Fecha de nacimiento — al final */}
              <div className="space-y-2 sm:col-span-2">
                <Label>Fecha de nacimiento</Label>
                <Input
                    type="date"
                    value={form.birthDate}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        birthDate: e.target.value,
                        username: prev.name
                          ? generateUsername(prev.name, e.target.value)
                          : prev.username,
                      }))
                    }
                  />
              </div>

            </div>
          </section>

          <section className="space-y-4">
            <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200">
              Datos de acceso
            </h3>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Usuario</Label>
                <Input
                  value={form.username}
                  readOnly
                  className="bg-slate-100 dark:bg-slate-900"
                />
              </div>

              <div className="space-y-2">
                <Label>Correo electrónico</Label>
                <Input
                  type="email"
                  value={form.email}
                  onChange={(e) =>
                    setForm({ ...form, email: e.target.value })
                  }
                />
              </div>

              <div className="space-y-2 sm:col-span-2">
                <Label>
                  {editingUser ? "Nueva contraseña" : "Contraseña"}
                </Label>

                <div className="relative">
                  <Input
                    type={showPassword ? "text" : "password"}
                    value={form.password}
                    className="pr-10"
                    placeholder={
                      editingUser
                        ? "Dejar vacío para no cambiar la contraseña"
                        : "Ingrese la contraseña"
                    }
                    onChange={(e) =>
                      setForm({ ...form, password: e.target.value })
                    }
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>

                {editingUser && (
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Solo escribe una nueva contraseña si deseas cambiarla.
                  </p>
                )}
              </div>
            </div>
          </section>

          <section className="space-y-4">
            <h3 className="text-sm font-semibold text-slate-700 dark:text-slate-200">
              Rol y permisos
            </h3>

            <div className="space-y-2">
              <Label>Rol</Label>

              <Select
                value={form.roleId ? String(form.roleId) : ""}
                disabled={isMainAdmin}
                onValueChange={(value) =>
                  setForm({ ...form, roleId: Number(value) })
                }
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Selecciona un rol" />
                </SelectTrigger>

                <SelectContent>
                  {roles.map((role) => (
                    <SelectItem key={role.id} value={String(role.id)}>
                      {role.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {isMainAdmin && (
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  El rol del administrador principal no se puede modificar.
                </p>
              )}
            </div>
            <div className="flex items-center gap-2 pt-2">
              <Checkbox
                checked={form.isActive}
                onCheckedChange={(checked) =>
                  setForm({ ...form, isActive: Boolean(checked) })
                }
              />
              <Label className={form.isActive ? "text-slate-400" : "text-slate-400"}>
                {form.isActive ? "Usuario activo" : "Usuario inactivo"}
              </Label>
            </div>
          </section>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancelar
          </Button>

          <Button onClick={handleSubmit} disabled={saving || consulting}>
            {saving ? "Guardando..." : editingUser ? "Actualizar" : "Guardar"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default UserFormDialog;