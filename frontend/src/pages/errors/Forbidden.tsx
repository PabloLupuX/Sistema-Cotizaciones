import { Link } from "react-router-dom";
import { ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";

function Forbidden() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 px-4 dark:bg-slate-950">
      <div className="max-w-md text-center">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-red-600 text-white shadow-lg">
          <ShieldAlert className="h-10 w-10" />
        </div>

        <h1 className="mt-6 text-6xl font-bold text-slate-900 dark:text-white">
          403
        </h1>

        <h2 className="mt-3 text-2xl font-bold text-slate-800 dark:text-slate-100">
          Acceso denegado
        </h2>

        <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
          No tienes permisos para acceder a esta sección.
        </p>

        <Button asChild className="mt-6">
          <Link to="/dashboard">Volver al dashboard</Link>
        </Button>
      </div>
    </div>
  );
}

export default Forbidden;