import { Copyright } from "lucide-react";

function Footer() {
  return (
    <footer className="mt-10 flex items-center justify-center gap-2 border-t py-5 text-center text-sm text-muted-foreground">
      <Copyright className="h-4 w-4" />
      <span>
        {new Date().getFullYear()} CotizaPro. Todos los derechos reservados.
      </span>
    </footer>
  );
}

export default Footer;