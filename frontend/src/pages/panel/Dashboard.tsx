import { useEffect, useState } from "react";
import { HubConnectionBuilder, LogLevel } from "@microsoft/signalr";
import { useNavigate } from "react-router-dom";

import Layout from "../../components/layout/Layout";
import api from "@/api/axios";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";

import {
  ArrowUpRight,
  Ban,
  CheckCircle2,
  Clock3,
  FileText,
  Plus,
  Send,
  TrendingUp,
  XCircle,
} from "lucide-react";

type DashboardRecentQuote = {
  id: number;
  number: string;
  clientName: string;
  status: string;
  total: number;
  createdAt: string;
};

type DashboardData = {
  totalQuotes: number;
  pendingQuotes: number;
  approvedQuotes: number;
  rejectedQuotes: number;
  cancelledQuotes: number;
  sentQuotes: number;

  quotedValue: number;
  approvedValue: number;

  todayIncome: number;
  monthIncome: number;
  yearIncome: number;

  approvedPercentage: number;
  pendingPercentage: number;
  rejectedPercentage: number;
  cancelledPercentage: number;

  recentQuotes: DashboardRecentQuote[];
};

const initialDashboard: DashboardData = {
  totalQuotes: 0,
  pendingQuotes: 0,
  approvedQuotes: 0,
  rejectedQuotes: 0,
  cancelledQuotes: 0,
  sentQuotes: 0,

  quotedValue: 0,
  approvedValue: 0,

  todayIncome: 0,
  monthIncome: 0,
  yearIncome: 0,

  approvedPercentage: 0,
  pendingPercentage: 0,
  rejectedPercentage: 0,
  cancelledPercentage: 0,

  recentQuotes: [],
};

function formatCurrency(value: number) {
  return new Intl.NumberFormat("es-PE", {
    style: "currency",
    currency: "PEN",
  }).format(value ?? 0);
}

function formatDate(value: string) {
  const date = new Date(value);

  return date.toLocaleDateString("es-PE", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function translateStatus(status: string) {
  const normalized = status.toUpperCase();

  if (normalized === "APPROVED") return "Aprobada";
  if (normalized === "PENDING") return "Pendiente";
  if (normalized === "REJECTED") return "Rechazada";
  if (normalized === "CANCELLED") return "Cancelada";

  return status;
}

function getStatusBadge(status: string) {
  const normalized = status.toUpperCase();
  const label = translateStatus(status);

  if (normalized === "APPROVED") {
    return (
      <Badge className="bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/10 dark:text-emerald-400">
        {label}
      </Badge>
    );
  }

  if (normalized === "PENDING") {
    return (
      <Badge className="bg-amber-500/10 text-amber-600 hover:bg-amber-500/10 dark:text-amber-400">
        {label}
      </Badge>
    );
  }

  if (normalized === "REJECTED") {
    return (
      <Badge className="bg-red-500/10 text-red-600 hover:bg-red-500/10 dark:text-red-400">
        {label}
      </Badge>
    );
  }

  if (normalized === "CANCELLED") {
    return (
      <Badge className="bg-slate-500/10 text-slate-600 hover:bg-slate-500/10 dark:text-slate-400">
        {label}
      </Badge>
    );
  }

  return (
    <Badge className="bg-primary/10 text-primary hover:bg-primary/10">
      {label}
    </Badge>
  );
}

function Dashboard() {
  const navigate = useNavigate();
  const [dashboard, setDashboard] = useState<DashboardData>(initialDashboard);

  const getDashboard = async () => {
    try {
      const response = await api.get("/dashboard");
      setDashboard(response.data ?? initialDashboard);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    getDashboard();

    const token = localStorage.getItem("token");

    if (!token) return;

    const connection = new HubConnectionBuilder()
      .withUrl(`${import.meta.env.VITE_SOCKET_URL}/hubs/dashboard`, {
        accessTokenFactory: () => token,
      })
      .withAutomaticReconnect()
      .configureLogging(LogLevel.Information)
      .build();

    connection.on("DashboardUpdated", () => {
      getDashboard();
    });

    connection.start().catch((error) => {
      console.error("Error al conectar DashboardHub:", error);
    });

    return () => {
      connection.stop();
    };
  }, []);

  return (
    <Layout>
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Gestión de cotizaciones
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Visualiza el estado, movimiento y rendimiento comercial del sistema.
          </p>
        </div>

       <Button className="rounded-xl" onClick={() => navigate("/quotes?create=1")}>
          <Plus className="mr-2 h-4 w-4" />
          Nueva cotización
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-5">
        <Card className="rounded-3xl">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div>
              <CardDescription>Total cotizaciones</CardDescription>
              <CardTitle className="text-3xl">{dashboard.totalQuotes}</CardTitle>
            </div>

            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <FileText className="h-5 w-5" />
            </div>
          </CardHeader>

          <CardContent>
            <p className="flex items-center gap-1 text-sm text-muted-foreground">
              <ArrowUpRight className="h-4 w-4 text-emerald-500" />
              Registradas en el sistema
            </p>
          </CardContent>
        </Card>

        <Card className="rounded-3xl">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div>
              <CardDescription>Pendientes</CardDescription>
              <CardTitle className="text-3xl">{dashboard.pendingQuotes}</CardTitle>
            </div>

            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-500/10 text-amber-500">
              <Clock3 className="h-5 w-5" />
            </div>
          </CardHeader>

          <CardContent>
            <p className="text-sm text-muted-foreground">
              Cotizaciones por revisar
            </p>
          </CardContent>
        </Card>

        <Card className="rounded-3xl">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div>
              <CardDescription>Aprobadas</CardDescription>
              <CardTitle className="text-3xl">{dashboard.approvedQuotes}</CardTitle>
            </div>

            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-500">
              <CheckCircle2 className="h-5 w-5" />
            </div>
          </CardHeader>

          <CardContent>
            <p className="text-sm text-muted-foreground">
              Oportunidades ganadas
            </p>
          </CardContent>
        </Card>

        <Card className="rounded-3xl">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div>
              <CardDescription>Rechazadas</CardDescription>
              <CardTitle className="text-3xl">{dashboard.rejectedQuotes}</CardTitle>
            </div>

            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-red-500/10 text-red-500">
              <XCircle className="h-5 w-5" />
            </div>
          </CardHeader>

          <CardContent>
            <p className="text-sm text-muted-foreground">
              Cotizaciones no aceptadas
            </p>
          </CardContent>
        </Card>

        <Card className="rounded-3xl">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div>
              <CardDescription>Canceladas</CardDescription>
              <CardTitle className="text-3xl">
                {dashboard.cancelledQuotes}
              </CardTitle>
            </div>

            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-500/10 text-slate-500">
              <Ban className="h-5 w-5" />
            </div>
          </CardHeader>

          <CardContent>
            <p className="text-sm text-muted-foreground">
              Cotizaciones anuladas
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 xl:grid-cols-3">
        <Card className="rounded-3xl xl:col-span-2">
          <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-primary" />
                <CardTitle>Últimas cotizaciones</CardTitle>
              </div>
              <CardDescription>
                Cotizaciones recientes registradas en el sistema
              </CardDescription>
            </div>

            <Button
              variant="outline"
              className="rounded-xl"
              onClick={() => navigate("/quotes")}
            >
              Ver todas
            </Button>
          </CardHeader>

          <CardContent>
            <div className="overflow-hidden rounded-2xl border">
              <div className="grid grid-cols-5 bg-muted/60 px-4 py-3 text-xs font-semibold text-muted-foreground">
                <span>Código</span>
                <span className="col-span-2">Cliente</span>
                <span>Monto</span>
                <span className="text-right">Estado</span>
              </div>

              {dashboard.recentQuotes.length === 0 ? (
                <div className="px-4 py-10 text-center text-sm text-muted-foreground">
                  No hay cotizaciones registradas.
                </div>
              ) : (
                dashboard.recentQuotes.map((quote) => (
                  <div
                    key={quote.id}
                    className="grid grid-cols-5 items-center border-t px-4 py-4 text-sm"
                  >
                    <div>
                      <p className="font-semibold">{quote.number}</p>
                      <p className="text-xs text-muted-foreground">
                        {formatDate(quote.createdAt)}
                      </p>
                    </div>

                    <div className="col-span-2">
                      <p className="font-medium">{quote.clientName}</p>
                      <p className="text-xs text-muted-foreground">
                        Cotización comercial
                      </p>
                    </div>

                    <p className="font-semibold">{formatCurrency(quote.total)}</p>

                    <div className="text-right">
                      {getStatusBadge(quote.status)}
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-3xl">
          <CardHeader>
            <CardTitle>Resumen comercial</CardTitle>
            <CardDescription>
              Estado general e ingresos aprobados
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-5">
            <div>
              <div className="mb-2 flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Aprobadas</span>
                <span className="font-semibold">
                  {dashboard.approvedPercentage}%
                </span>
              </div>
              <Progress value={dashboard.approvedPercentage} />
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Pendientes</span>
                <span className="font-semibold">
                  {dashboard.pendingPercentage}%
                </span>
              </div>
              <Progress value={dashboard.pendingPercentage} />
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Rechazadas</span>
                <span className="font-semibold">
                  {dashboard.rejectedPercentage}%
                </span>
              </div>
              <Progress value={dashboard.rejectedPercentage} />
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Canceladas</span>
                <span className="font-semibold">
                  {dashboard.cancelledPercentage}%
                </span>
              </div>
              <Progress value={dashboard.cancelledPercentage} />
            </div>

            <Separator />

            <div className="space-y-4">
              <div className="flex items-center justify-between rounded-2xl bg-muted/50 p-4">
                <div className="flex items-center gap-3">
                  <Send className="h-5 w-5 text-primary" />
                  <span className="text-sm text-muted-foreground">Enviadas</span>
                </div>
                <span className="font-semibold">{dashboard.sentQuotes}</span>
              </div>

              <div className="flex items-center justify-between rounded-2xl bg-muted/50 p-4">
                <span className="text-sm text-muted-foreground">
                  Valor cotizado
                </span>
                <span className="font-semibold">
                  {formatCurrency(dashboard.quotedValue)}
                </span>
              </div>

              <div className="flex items-center justify-between rounded-2xl bg-muted/50 p-4">
                <span className="text-sm text-muted-foreground">
                  Valor aprobado
                </span>
                <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                  {formatCurrency(dashboard.approvedValue)}
                </span>
              </div>

              <Separator />

              <div className="flex items-center justify-between rounded-2xl bg-muted/50 p-4">
                <span className="text-sm text-muted-foreground">
                  Ingresos de hoy
                </span>
                <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                  {formatCurrency(dashboard.todayIncome)}
                </span>
              </div>

              <div className="flex items-center justify-between rounded-2xl bg-muted/50 p-4">
                <span className="text-sm text-muted-foreground">
                  Ingresos del mes
                </span>
                <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                  {formatCurrency(dashboard.monthIncome)}
                </span>
              </div>

              <div className="flex items-center justify-between rounded-2xl bg-muted/50 p-4">
                <span className="text-sm text-muted-foreground">
                  Ingresos del año
                </span>
                <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                  {formatCurrency(dashboard.yearIncome)}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}

export default Dashboard;