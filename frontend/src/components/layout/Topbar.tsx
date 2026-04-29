import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  LogOut,
  Menu,
  Moon,
  PanelLeftClose,
  Settings,
  Sun,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface TopbarProps {
  sidebarOpen: boolean;
  onToggleSidebar: () => void;
  title?: string;
  subtitle?: string;
}

function Topbar({ sidebarOpen, onToggleSidebar, title, subtitle }: TopbarProps) {
  const navigate = useNavigate();
  const [darkMode, setDarkMode] = useState(false);

  const storedUser = localStorage.getItem("user");
  const user = storedUser ? JSON.parse(storedUser) : null;

  useEffect(() => {
    const savedTheme = localStorage.getItem("theme");

    if (savedTheme === "dark") {
      document.documentElement.classList.add("dark");
      setDarkMode(true);
    }
  }, []);

  const handleToggleDarkMode = () => {
    const newValue = !darkMode;
    setDarkMode(newValue);

    if (newValue) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-4">
        <Button
          type="button"
          variant="outline"
          size="icon"
          onClick={onToggleSidebar}
          className="h-11 w-11 rounded-2xl bg-background shadow-sm"
        >
          {sidebarOpen ? (
            <PanelLeftClose className="h-5 w-5" />
          ) : (
            <Menu className="h-5 w-5" />
          )}
        </Button>

        <div>
          <p className="text-sm text-muted-foreground">
            {subtitle || "Panel principal"}
          </p>

          <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
            {title || "Dashboard"}
          </h2>
        </div>
      </div>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="outline"
            className="h-auto justify-between gap-3 rounded-full bg-background px-3 py-2 shadow-sm sm:min-w-56"
          >
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold leading-none">
                {user?.name || "Usuario"}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">
                {user?.role || "Sin rol"}
              </p>
            </div>

            <Avatar className="h-10 w-10">
              <AvatarFallback className="bg-blue-600 font-bold text-white">
                {(user?.name || "U").charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
          </Button>
        </DropdownMenuTrigger>

        <DropdownMenuContent align="end" className="w-64 rounded-2xl p-2">
          <DropdownMenuLabel>
            <div>
              <p className="text-sm font-semibold">{user?.name || "Usuario"}</p>
              <p className="text-xs font-normal text-muted-foreground">
                {user?.role || "Sin rol"}
              </p>
            </div>
          </DropdownMenuLabel>

          <DropdownMenuSeparator />

          <DropdownMenuItem
            onClick={handleToggleDarkMode}
            className="cursor-pointer rounded-xl"
          >
            {darkMode ? (
              <Moon className="mr-2 h-4 w-4" />
            ) : (
              <Sun className="mr-2 h-4 w-4" />
            )}
            Modo dark
            <span className="ml-auto text-xs text-muted-foreground">
              {darkMode ? "Activo" : "Inactivo"}
            </span>
          </DropdownMenuItem>

          <DropdownMenuItem
            onClick={() => navigate("/settings")}
            className="cursor-pointer rounded-xl"
          >
            <Settings className="mr-2 h-4 w-4" />
            Configuraciones
          </DropdownMenuItem>
          <DropdownMenuSeparator />

          <DropdownMenuItem
            onClick={handleLogout}
            className="cursor-pointer rounded-xl text-red-600 focus:text-red-600"
          >
            <LogOut className="mr-2 h-4 w-4" />
            Cerrar sesión
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </header>
  );
}

export default Topbar;