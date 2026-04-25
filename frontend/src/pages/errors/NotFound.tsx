import { Link } from "react-router-dom";
import { Ghost } from "lucide-react";
import { Button } from "@/components/ui/button";

function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 px-4 dark:bg-slate-950">
      <div className="max-w-md text-center">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-blue-600 text-white shadow-lg">
          <Ghost className="h-10 w-10" />
        </div>

        <h1 className="mt-6 text-6xl font-bold text-slate-900 dark:text-white">
          404
        </h1>

        <h2 className="mt-3 text-2xl font-bold text-slate-800 dark:text-slate-100">
          Página no encontrada
        </h2>

        <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
          La página que intentas visitar no existe o fue movida.
        </p>

        <Button asChild className="mt-6">
          <Link to="/dashboard">Volver al dashboard</Link>
        </Button>
      </div>
    </div>
  );
}

export default NotFound;