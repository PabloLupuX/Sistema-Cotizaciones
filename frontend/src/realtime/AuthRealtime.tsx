import { useEffect } from "react";
import { HubConnectionBuilder, HubConnectionState } from "@microsoft/signalr";
import { toast } from "sonner";
import api from "@/api/axios";

function AuthRealtime() {
  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) return;

    const connection = new HubConnectionBuilder()
      .withUrl(`${import.meta.env.VITE_SOCKET_URL}/hubs/presence`, {
        accessTokenFactory: () => localStorage.getItem("token") || "",
      })
      .withAutomaticReconnect()
      .build();

    connection.on("PermissionsUpdated", async () => {
      try {
        const response = await api.get("/auth/me");

        localStorage.setItem("token", response.data.token);
        localStorage.setItem("user", JSON.stringify(response.data.user));
        localStorage.setItem(
          "permissions",
          JSON.stringify(response.data.permissions)
        );

        toast.info("Tus permisos fueron actualizados.");

        window.dispatchEvent(new Event("auth-updated"));
      } catch {
        localStorage.clear();
        window.location.href = "/login";
      }
    });

    connection.on("ForceLogout", () => {
      localStorage.clear();
      toast.error("Tu sesión fue cerrada por el administrador.");
      window.location.href = "/login";
    });

    const startConnection = async () => {
      try {
        if (connection.state === HubConnectionState.Disconnected) {
          await connection.start();
        }
      } catch {
        console.log("No se pudo conectar a SignalR.");
      }
    };

    startConnection();

    return () => {
      connection.stop();
    };
  }, []);

  return null;
}

export default AuthRealtime;