import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Ghost } from "lucide-react";

function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-100 px-4 text-center dark:bg-slate-950">
      <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-lg">
        <Ghost size={40} />
      </div>

      <h1 className="mt-6 text-6xl font-bold text-slate-900 dark:text-white">
        404
      </h1>

      <p className="mt-4 text-lg text-slate-600 dark:text-slate-400">
        Esta página no existe o fue movida.
      </p>

      <Button asChild className="mt-6">
        <Link to="/dashboard">Volver al dashboard</Link>
      </Button>
    </div>
  );
}

export default NotFound;