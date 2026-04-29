import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  BarChart3,
  CalendarDays,
  CheckCircle2,
  Clock3,
  FileText,
  XCircle,
} from "lucide-react";

import Layout from "@/components/layout/Layout";
import api from "@/api/axios";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import type { QuoteReport } from "./types";

function Reports() {
  const [report, setReport] = useState<QuoteReport | null>(null);
  const [loading, setLoading] = useState(false);

  const today = new Date().toISOString().slice(0, 10);
  const last30Days = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 10);

  const [from, setFrom] = useState(last30Days);
  const [to, setTo] = useState(today);

  const getApiErrorMessage = (error: any, fallback: string) => {
    return (
      error?.response?.data?.message ||
      error?.response?.data?.title ||
      fallback
    );
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("es-PE", {
      style: "currency",
      currency: "PEN",
    }).format(value || 0);
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString("es-PE", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  const loadReport = async () => {
    try {
      setLoading(true);

      const response = await api.get("/reports/quotes", {
        params: {
          from,
          to,
        },
      });

      setReport(response.data);
    } catch (error: any) {
      toast.error(
        getApiErrorMessage(error, "No se pudo cargar el reporte.")
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReport();
  }, []);

  return (
    <Layout
      title="Reportes"
      subtitle="Resumen de cotizaciones por fecha y estado"
    >
      <div className="mb-6 rounded-3xl border bg-card p-5">
        <div className="grid gap-4 md:grid-cols-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Desde</label>
            <Input
              type="date"
              value={from}
              onChange={(e) => setFrom(e.target.value)}
              className="h-11"
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">Hasta</label>
            <Input
              type="date"
              value={to}
              onChange={(e) => setTo(e.target.value)}
              className="h-11"
            />
          </div>

          <div className="flex items-end">
            <Button
              onClick={loadReport}
              disabled={loading}
              className="h-11 w-full"
            >
              <CalendarDays className="mr-2 h-4 w-4" />
              {loading ? "Cargando..." : "Filtrar"}
            </Button>
          </div>

          <div className="flex items-end">
            <Button
              variant="outline"
              className="h-11 w-full"
              disabled={loading}
              onClick={() => {
                setFrom(last30Days);
                setTo(today);
                setTimeout(loadReport, 100);
              }}
            >
              Últimos 30 días
            </Button>
          </div>
        </div>
      </div>

      <div className="mb-6 grid gap-4 md:grid-cols-4">
        <Card className="rounded-3xl">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">
              Cotizaciones
            </CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">
              {report?.totalQuotes ?? 0}
            </p>
            <p className="text-xs text-muted-foreground">
              Total generadas
            </p>
          </CardContent>
        </Card>

        <Card className="rounded-3xl">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">
              Aprobadas
            </CardTitle>
            <CheckCircle2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">
              {report?.approvedQuotes ?? 0}
            </p>
            <p className="text-xs text-muted-foreground">
              Cotizaciones aprobadas
            </p>
          </CardContent>
        </Card>

        <Card className="rounded-3xl">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">
              Pendientes
            </CardTitle>
            <Clock3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">
              {report?.pendingQuotes ?? 0}
            </p>
            <p className="text-xs text-muted-foreground">
              En espera
            </p>
          </CardContent>
        </Card>

        <Card className="rounded-3xl">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">
              Total cotizado
            </CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-bold">
              {formatCurrency(report?.total ?? 0)}
            </p>
            <p className="text-xs text-muted-foreground">
              Importe acumulado
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="mb-6 grid gap-4 md:grid-cols-4">
        <Card className="rounded-3xl">
          <CardContent className="p-5">
            <p className="text-sm text-muted-foreground">Subtotal</p>
            <p className="text-xl font-semibold">
              {formatCurrency(report?.subtotal ?? 0)}
            </p>
          </CardContent>
        </Card>

        <Card className="rounded-3xl">
          <CardContent className="p-5">
            <p className="text-sm text-muted-foreground">Descuento</p>
            <p className="text-xl font-semibold">
              {formatCurrency(report?.discount ?? 0)}
            </p>
          </CardContent>
        </Card>

        <Card className="rounded-3xl">
          <CardContent className="p-5">
            <p className="text-sm text-muted-foreground">IGV</p>
            <p className="text-xl font-semibold">
              {formatCurrency(report?.tax ?? 0)}
            </p>
          </CardContent>
        </Card>

        <Card className="rounded-3xl">
          <CardContent className="p-5">
            <p className="text-sm text-muted-foreground">Rechazadas / Canceladas</p>
            <p className="text-xl font-semibold">
              {(report?.rejectedQuotes ?? 0) + (report?.cancelledQuotes ?? 0)}
            </p>
          </CardContent>
        </Card>
      </div>

      <Card className="rounded-3xl">
        <CardHeader>
          <CardTitle>Reporte diario</CardTitle>
        </CardHeader>

        <CardContent>
          <div className="overflow-hidden border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Fecha</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Aprobadas</TableHead>
                  <TableHead>Pendientes</TableHead>
                  <TableHead className="text-right">Monto</TableHead>
                </TableRow>
              </TableHeader>

              <TableBody>
                {loading ? (
                  <TableRow>
                    <TableCell
                      colSpan={5}
                      className="py-8 text-center text-muted-foreground"
                    >
                      Cargando reporte...
                    </TableCell>
                  </TableRow>
                ) : !report || report.daily.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={5}
                      className="py-8 text-center text-muted-foreground"
                    >
                      No hay datos en el rango seleccionado.
                    </TableCell>
                  </TableRow>
                ) : (
                  report.daily.map((item) => (
                    <TableRow key={item.date}>
                      <TableCell>{formatDate(item.date)}</TableCell>
                      <TableCell>{item.totalQuotes}</TableCell>
                      <TableCell>{item.approvedQuotes}</TableCell>
                      <TableCell>{item.pendingQuotes}</TableCell>
                      <TableCell className="text-right font-medium">
                        {formatCurrency(item.totalAmount)}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </Layout>
  );
}

export default Reports;