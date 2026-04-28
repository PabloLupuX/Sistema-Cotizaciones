import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowRight,
  BadgeCheck,
  Loader2,
  LockKeyhole,
  Mail,
  ReceiptText,
} from "lucide-react";

import api from "../../api/axios";

import { Button } from "@/components/ui/button";
//import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";

function Login() {
  const navigate = useNavigate();

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage("");
    setLoading(true);

  try {
    console.log("LOGIN START");

    const response = await api.post("/auth/login", {
      identifier,
      password,
    });

    console.log("LOGIN OK");

    localStorage.setItem("token", response.data.token);
    localStorage.setItem("user", JSON.stringify(response.data.user));
    localStorage.setItem("permissions", JSON.stringify(response.data.permissions));

    navigate("/dashboard");

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } catch (error: any) {
    console.log("LOGIN ERROR", error);

    if (error.response) {
      const data = error.response.data;

      if (typeof data === "string") {
        setErrorMessage(data);
      } else {
        setErrorMessage(data.message || "Error al iniciar sesión.");
      }
    } else {
      setErrorMessage("No se pudo conectar con el servidor.");
    }

  } finally {
    console.log("FINALLY");
    setLoading(false);
  }
};

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100 px-4 py-8">
      <section className="grid w-full max-w-5xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl lg:grid-cols-[0.95fr_1.05fr]">
        <aside className="hidden bg-slate-950 p-10 text-white lg:flex lg:flex-col lg:justify-between">
          <div>
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-600">
              <ReceiptText className="h-6 w-6" />
            </div>

            <h1 className="mt-8 text-4xl font-bold tracking-tight">
              Sistema de Cotizaciones
            </h1>

            <p className="mt-4 max-w-sm text-sm leading-7 text-slate-300">
              Gestiona clientes, servicios y cotizaciones desde una plataforma
              segura, ordenada y fácil de usar.
            </p>
          </div>

          <div className="space-y-4">
            <div className="flex items-center gap-3 text-sm text-slate-300">
              <BadgeCheck className="h-5 w-5 text-blue-400" />
              Control comercial centralizado
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/5 p-4">
              <p className="text-xs font-medium text-slate-300">
                ASP.NET Core Web API · React · TypeScript
              </p>
            </div>
          </div>
        </aside>

<div className="flex items-center justify-center p-6 sm:p-10 lg:p-14">
  <div className="w-full max-w-md">
    <div className="mb-8">
      <h2 className="text-3xl font-bold tracking-tight text-slate-950">
        Iniciar sesión
      </h2>
      <p className="mt-2 text-sm text-slate-500">
        Ingresa tus credenciales para continuar.
      </p>
    </div>

    {errorMessage && (
      <Alert variant="destructive" className="mb-5">
        <AlertDescription>{errorMessage}</AlertDescription>
      </Alert>
    )}

    <form onSubmit={handleLogin} className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="identifier">Usuario o correo</Label>
        <div className="relative">
          <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
  id="identifier"
  type="text"
  placeholder="admin@test.com"
  value={identifier}
  onChange={(e) => setIdentifier(e.target.value)}
  className="h-12 rounded-xl pl-10"
  autoComplete="username"
  required
/>
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="password">Contraseña</Label>
        <div className="relative">
          <LockKeyhole className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
      <Input
  id="password"
  type="password"
  placeholder="••••••••"
  value={password}
  onChange={(e) => setPassword(e.target.value)}
  className="h-12 rounded-xl pl-10"
  autoComplete="current-password"
  required
/>
        </div>
      </div>

      <Button
  type="submit"
  disabled={loading}
  className="h-12 w-full rounded-xl bg-blue-600 font-semibold hover:bg-blue-700"
>
        {loading ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Ingresando...
          </>
        ) : (
          <>
            Ingresar
            <ArrowRight className="ml-2 h-4 w-4" />
          </>
        )}
      </Button>
    </form>

    <p className="mt-6 text-center text-xs text-slate-400">
      Acceso exclusivo para usuarios autorizados.
    </p>
  </div>
</div>
      </section>
    </main>
  );
}

export default Login;