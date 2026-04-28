import { NavLink } from "react-router-dom";
import { useEffect, useState } from "react";
import {
  BarChart3,
  FileText,
  LayoutDashboard,
  Lock,
  Package,
  ReceiptText,
  Settings,
  Shield,
  Users,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";

type SidebarProps = {
  isOpen: boolean;
  onClose: () => void;
};

type LoggedUser = {
  id: number;
  username: string;
  name: string;
  email: string;
  role: string;
};

type MenuItem = {
  label: string;
  path: string;
  icon: React.ElementType;
  permission?: string;
};

type MenuGroup = {
  title: string;
  items: MenuItem[];
};

const menuGroups: MenuGroup[] = [
  {
    title: "Principal",
    items: [
      {
        label: "Dashboard",
        path: "/dashboard",
        icon: LayoutDashboard,
      },
    ],
  },
  {
    title: "Gestión comercial",
    items: [
      {
        label: "Clientes",
        path: "/clients",
        icon: Users,
        permission: "view_client",
      },
      {
        label: "Productos / Servicios",
        path: "/products",
        icon: Package,
        permission: "view_item",
      },
      {
        label: "Cotizaciones",
        path: "/quotes",
        icon: FileText,
        permission: "view_quote",
      },
    ],
  },
  {
    title: "Seguridad",
    items: [
      {
        label: "Usuarios",
        path: "/users",
        icon: Lock,
        permission: "view_user",
      },
      {
        label: "Roles y permisos",
        path: "/roles",
        icon: Shield,
        permission: "view_role",
      },
    ],
  },
  {
    title: "Administración",
    items: [
      {
        label: "Reportes",
        path: "/reportes",
        icon: BarChart3,
        permission: "view_report",
      },
      {
        label: "Configuración",
        path: "/settings",
        icon: Settings,
        permission: "view_config",
      },
    ],
  },
];

const getPermissions = (): string[] => {
  try {
    const storedPermissions = localStorage.getItem("permissions");
    return storedPermissions ? JSON.parse(storedPermissions) : [];
  } catch {
    return [];
  }
};

const getUser = (): LoggedUser | null => {
  try {
    const storedUser = localStorage.getItem("user");
    return storedUser ? JSON.parse(storedUser) : null;
  } catch {
    return null;
  }
};

function Sidebar({ isOpen, onClose }: SidebarProps) {
  const [permissions, setPermissions] = useState<string[]>(getPermissions());
  const [user, setUser] = useState<LoggedUser | null>(getUser());

  useEffect(() => {
    const syncAuth = () => {
      setPermissions(getPermissions());
      setUser(getUser());
    };

    window.addEventListener("auth-updated", syncAuth);
    window.addEventListener("storage", syncAuth);

    return () => {
      window.removeEventListener("auth-updated", syncAuth);
      window.removeEventListener("storage", syncAuth);
    };
  }, []);

  const visibleMenuGroups = menuGroups
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => {
        if (!item.permission) return true;
        return permissions.includes(item.permission);
      }),
    }))
    .filter((group) => group.items.length > 0);

  const closeMobile = () => {
    if (window.innerWidth < 1024) onClose();
  };

  return (
    <aside
      className={`fixed left-0 top-0 z-40 flex h-screen w-72 flex-col border-r bg-background px-4 py-5 shadow-xl transition-transform duration-300 dark:border-slate-800 ${
        isOpen ? "translate-x-0" : "-translate-x-full"
      }`}
    >
      <div className="mb-5 flex items-center justify-between px-1">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-lg shadow-blue-600/25">
            <ReceiptText className="h-6 w-6" />
          </div>

          <div>
            <h1 className="text-lg font-bold tracking-tight">CotizaPro</h1>
            <p className="text-xs text-muted-foreground">
              Sistema de cotizaciones
            </p>
          </div>
        </div>

        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={onClose}
          className="rounded-xl lg:hidden"
        >
          <X className="h-5 w-5" />
        </Button>
      </div>

      <Separator className="mb-4" />

      <ScrollArea className="flex-1 pr-2">
        <nav className="space-y-6">
          {visibleMenuGroups.map((group) => (
            <div key={group.title}>
              <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                {group.title}
              </p>

              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;

                  return (
                    <NavLink
                      key={item.path}
                      to={item.path}
                      onClick={closeMobile}
                      className={({ isActive }) =>
                        `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                          isActive
                            ? "bg-blue-600 text-white shadow-md shadow-blue-600/20"
                            : "text-muted-foreground hover:bg-muted hover:text-foreground"
                        }`
                      }
                    >
                      <Icon className="h-5 w-5" />
                      <span className="truncate">{item.label}</span>
                    </NavLink>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
      </ScrollArea>

      <Separator className="my-4" />

      <div className="rounded-2xl border bg-muted/40 p-4">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-xs text-muted-foreground">Sesión activa</p>

            <p className="mt-1 truncate text-sm font-semibold">
              {user?.name ?? "Usuario"}
            </p>

            <p className="truncate text-xs text-muted-foreground">
              {user?.role ?? "Sin rol"}
            </p>
          </div>

          <Badge variant="secondary" className="rounded-full">
            Online
          </Badge>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;