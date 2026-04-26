import Layout from "../../components/layout/Layout";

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
  CheckCircle2,
  Clock3,
  FileText,
  Plus,
  Send,
  TrendingUp,
  XCircle,
} from "lucide-react";

const recentQuotes = [
  {
    code: "COT-0001",
    client: "Cliente de prueba",
    amount: "S/ 0.00",
    status: "Pendiente",
    date: "Hoy",
  },
  {
    code: "COT-0002",
    client: "Empresa Demo SAC",
    amount: "S/ 0.00",
    status: "Aprobada",
    date: "Hoy",
  },
  {
    code: "COT-0003",
    client: "Negocio Comercial",
    amount: "S/ 0.00",
    status: "Enviada",
    date: "Ayer",
  },
];

function getStatusBadge(status: string) {
  if (status === "Aprobada") {
    return (
      <Badge className="bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/10 dark:text-emerald-400">
        Aprobada
      </Badge>
    );
  }

  if (status === "Pendiente") {
    return (
      <Badge className="bg-amber-500/10 text-amber-600 hover:bg-amber-500/10 dark:text-amber-400">
        Pendiente
      </Badge>
    );
  }

  if (status === "Rechazada") {
    return (
      <Badge className="bg-red-500/10 text-red-600 hover:bg-red-500/10 dark:text-red-400">
        Rechazada
      </Badge>
    );
  }

  return (
    <Badge className="bg-primary/10 text-primary hover:bg-primary/10">
      Enviada
    </Badge>
  );
}

function Dashboard() {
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

        <Button className="rounded-xl">
          <Plus className="mr-2 h-4 w-4" />
          Nueva cotización
        </Button>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4">
        <Card className="rounded-3xl">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <div>
              <CardDescription>Total cotizaciones</CardDescription>
              <CardTitle className="text-3xl">0</CardTitle>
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
              <CardTitle className="text-3xl">0</CardTitle>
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
              <CardTitle className="text-3xl">0</CardTitle>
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
              <CardTitle className="text-3xl">0</CardTitle>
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

            <Button variant="outline" className="rounded-xl">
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

              {recentQuotes.map((quote) => (
                <div
                  key={quote.code}
                  className="grid grid-cols-5 items-center border-t px-4 py-4 text-sm"
                >
                  <div>
                    <p className="font-semibold">{quote.code}</p>
                    <p className="text-xs text-muted-foreground">
                      {quote.date}
                    </p>
                  </div>

                  <div className="col-span-2">
                    <p className="font-medium">{quote.client}</p>
                    <p className="text-xs text-muted-foreground">
                      Cotización comercial
                    </p>
                  </div>

                  <p className="font-semibold">{quote.amount}</p>

                  <div className="text-right">{getStatusBadge(quote.status)}</div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-3xl">
          <CardHeader>
            <CardTitle>Resumen comercial</CardTitle>
            <CardDescription>
              Estado general de las cotizaciones
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-5">
            <div>
              <div className="mb-2 flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Aprobadas</span>
                <span className="font-semibold">0%</span>
              </div>
              <Progress value={0} />
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Pendientes</span>
                <span className="font-semibold">0%</span>
              </div>
              <Progress value={0} />
            </div>

            <Separator />

            <div className="space-y-4">
              <div className="flex items-center justify-between rounded-2xl bg-muted/50 p-4">
                <div className="flex items-center gap-3">
                  <Send className="h-5 w-5 text-primary" />
                  <span className="text-sm text-muted-foreground">
                    Enviadas
                  </span>
                </div>
                <span className="font-semibold">0</span>
              </div>

              <div className="flex items-center justify-between rounded-2xl bg-muted/50 p-4">
                <span className="text-sm text-muted-foreground">
                  Valor cotizado
                </span>
                <span className="font-semibold">S/ 0.00</span>
              </div>

              <div className="flex items-center justify-between rounded-2xl bg-muted/50 p-4">
                <span className="text-sm text-muted-foreground">
                  Valor aprobado
                </span>
                <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                  S/ 0.00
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