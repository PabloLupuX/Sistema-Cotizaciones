import { Copyright } from "lucide-react";

function Footer() {
  return (
    <footer className="mt-10 flex items-center justify-center gap-2 text-center text-sm text-slate-400">
      <Copyright size={16} />
      <span>
        {new Date().getFullYear()} CotizaPro. Todos los derechos reservados.
      </span>
    </footer>
  );
}

export default Footer;