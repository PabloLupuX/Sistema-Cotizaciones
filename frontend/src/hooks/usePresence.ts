import { useEffect } from "react";
import * as signalR from "@microsoft/signalr";
import { toast } from "sonner";

export function usePresence() {
  useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) {
      console.warn("❌ No hay token");
      return;
    }

    const API_URL = import.meta.env.VITE_API_URL;
    const BASE_URL = API_URL.replace("/api", "");

    console.log("🔌 Conectando a:", `${BASE_URL}/hubs/presence`);

    const connection = new signalR.HubConnectionBuilder()
      .withUrl(`${BASE_URL}/hubs/presence`, {
        accessTokenFactory: () => token,
      })
      .withAutomaticReconnect()
      .configureLogging(signalR.LogLevel.Information)
      .build();

    connection.on("UserStatusChanged", (data) => {
      console.log("Status:", data);

      window.dispatchEvent(
        new CustomEvent("UserStatusChanged", { detail: data })
      );
    });

    connection.on("ForceLogout", () => {
      console.log("ForceLogout recibido");

      toast.error("Tu sesión fue cerrada por el administrador.");

      localStorage.clear();

      setTimeout(() => {
        window.location.href = "/login";
      }, 1000);
    });

    connection
      .start()
      .then(() => console.log("SignalR conectado"))
      .catch((err) => console.error("❌ Error SignalR:", err));

    return () => {
      connection.stop();
    };
  }, []);
}