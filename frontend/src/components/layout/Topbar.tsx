import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Menu,
  PanelLeftClose,
  Moon,
  Sun,
  Settings,
  LogOut,
} from "lucide-react";

interface TopbarProps {
  sidebarOpen: boolean;
  onToggleSidebar: () => void;
}

function Topbar({ sidebarOpen, onToggleSidebar }: TopbarProps) {
  const navigate = useNavigate();
  const [userMenuOpen, setUserMenuOpen] = useState(false);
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
        <button
          onClick={onToggleSidebar}
          className="rounded-2xl bg-white p-3 text-slate-600 shadow-sm hover:bg-slate-50 dark:bg-slate-900 dark:text-white dark:hover:bg-slate-800"
        >
          {sidebarOpen ? <PanelLeftClose size={22} /> : <Menu size={22} />}
        </button>

        <div>
          <p className="text-sm font-medium text-slate-400">
            Panel principal
          </p>
          <h2 className="text-2xl font-bold text-slate-800 dark:text-white sm:text-3xl">
            Dashboard
          </h2>
        </div>
      </div>

      <div className="relative">
        <button
          onClick={() => setUserMenuOpen(!userMenuOpen)}
          className="flex w-full items-center justify-between gap-4 rounded-full bg-white px-5 py-3 shadow-sm dark:bg-slate-900 sm:w-auto"
        >
          <div className="text-left sm:text-right">
            <p className="text-sm font-semibold text-slate-700 dark:text-white">
              {user?.name || "Usuario"}
            </p>
            <p className="text-xs text-slate-400">
              {user?.role || "Sin rol"}
            </p>
          </div>

          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-600 font-bold text-white">
            {(user?.name || "U").charAt(0).toUpperCase()}
          </div>
        </button>

        {userMenuOpen && (
          <div className="absolute right-0 z-50 mt-3 w-64 rounded-3xl bg-white p-3 shadow-xl dark:bg-slate-900">
            <button
              onClick={handleToggleDarkMode}
              className="flex w-full items-center justify-between rounded-2xl px-4 py-3 text-sm font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <span className="flex items-center gap-2">
                {darkMode ? <Moon size={18} /> : <Sun size={18} />}
                Modo dark
              </span>
              <span>{darkMode ? "Activo" : "Inactivo"}</span>
            </button>

            <button
              onClick={() => alert("Configuraciones próximamente")}
              className="flex w-full items-center gap-2 rounded-2xl px-4 py-3 text-left text-sm font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <Settings size={18} />
              Configuraciones
            </button>

            <hr className="my-2 border-slate-100 dark:border-slate-800" />

            <button
              onClick={handleLogout}
              className="flex w-full items-center gap-2 rounded-2xl px-4 py-3 text-left text-sm font-semibold text-red-500 hover:bg-red-50 dark:hover:bg-red-950"
            >
              <LogOut size={18} />
              Cerrar sesión
            </button>
          </div>
        )}
      </div>
    </header>
  );
}

export default Topbar;