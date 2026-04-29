import { useEffect } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent } from "@/components/ui/card";
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  Search,
  Trash2,
} from "lucide-react";
import type { Quote } from "../types";

type Props = {
  quotes: Quote[];
  search: string;
  setSearch: (value: string) => void;
  statusFilter: string;
  setStatusFilter: (value: string) => void;
  loading: boolean;
  page: number;
  totalPages: number;
  setPage: React.Dispatch<React.SetStateAction<number>>;
  onView: (quote: Quote) => void;
  onDelete: (quote: Quote) => void;
};

function QuotesTable({
  quotes,
  search,
  setSearch,
  statusFilter,
  setStatusFilter,
  loading,
  page,
  totalPages,
  setPage,
  onView,
  onDelete,
}: Props) {
  useEffect(() => {
    const timer = setTimeout(() => {
      setPage(1);
    }, 400);

    return () => clearTimeout(timer);
  }, [search, statusFilter]);

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "APPROVED":
        return "Aprobada";
      case "REJECTED":
        return "Rechazada";
      case "CANCELLED":
        return "Cancelada";
      default:
        return "Pendiente";
    }
  };

  const getStatusClass = (status: string) => {
    switch (status) {
      case "APPROVED":
        return "rounded-full bg-green-100 text-green-700 hover:bg-green-100";
      case "REJECTED":
        return "rounded-full bg-red-100 text-red-700 hover:bg-red-100";
      case "CANCELLED":
        return "rounded-full bg-slate-100 text-slate-500 hover:bg-slate-100";
      default:
        return "rounded-full bg-yellow-100 text-yellow-700 hover:bg-yellow-100";
    }
  };

  return (
    <Card className="rounded-3xl">
      <CardContent className="p-5">
        <div className="mb-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
  <div className="relative w-full max-w-md">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

            <Input
              placeholder="Buscar por número, cliente o documento..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10 h-10"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm outline-none md:w-44"
          >
            <option value="">Todos los estados</option>
            <option value="PENDING">Pendiente</option>
            <option value="APPROVED">Aprobada</option>
            <option value="REJECTED">Rechazada</option>
            <option value="CANCELLED">Cancelada</option>
          </select>
        </div>

        <div className="overflow-hidden border  rounded-2xl">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Cotización</TableHead>
                <TableHead>Cliente</TableHead>
                <TableHead>Fecha</TableHead>
                <TableHead>Vencimiento</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead className="text-right">Total</TableHead>
                <TableHead className="text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {loading ? (
                [...Array(5)].map((_, i) => (
                  <TableRow key={i}>
                    <TableCell>
                      <Skeleton className="mb-2 h-4 w-[120px]" />
                      <Skeleton className="h-3 w-[80px]" />
                    </TableCell>

                    <TableCell>
                      <Skeleton className="mb-2 h-4 w-[160px]" />
                      <Skeleton className="h-3 w-[120px]" />
                    </TableCell>

                    <TableCell>
                      <Skeleton className="h-4 w-[90px]" />
                    </TableCell>

                    <TableCell>
                      <Skeleton className="h-4 w-[90px]" />
                    </TableCell>

                    <TableCell>
                      <Skeleton className="h-6 w-[90px] rounded-full" />
                    </TableCell>

                    <TableCell className="text-right">
                      <Skeleton className="ml-auto h-4 w-[90px]" />
                    </TableCell>

                    <TableCell className="text-right">
                      <div className="flex justify-end gap-1">
                        <Skeleton className="h-8 w-8 rounded-md" />
                        <Skeleton className="h-8 w-8 rounded-md" />
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              ) : quotes.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={7}
                    className="py-10 text-center text-muted-foreground"
                  >
                    No hay cotizaciones registradas.
                  </TableCell>
                </TableRow>
              ) : (
                quotes.map((quote) => (
                  <TableRow key={quote.id}>
                    <TableCell>
                      <p className="font-medium">{quote.number}</p>
                      <p className="text-xs text-muted-foreground">
                        ID #{quote.id}
                      </p>
                    </TableCell>

                    <TableCell>
                      <p className="font-medium">{quote.client?.fullName}</p>
                      <p className="text-xs text-muted-foreground">
                        {quote.client?.documentType}{" "}
                        {quote.client?.documentNumber}
                      </p>
                    </TableCell>

                    <TableCell>
                      {new Date(quote.issueDate).toLocaleDateString("es-PE")}
                    </TableCell>

                    <TableCell>
                      {quote.expirationDate
                        ? new Date(quote.expirationDate).toLocaleDateString(
                            "es-PE"
                          )
                        : "Sin fecha"}
                    </TableCell>

                    <TableCell>
                      <Badge className={getStatusClass(quote.status)}>
                        {getStatusLabel(quote.status)}
                      </Badge>
                    </TableCell>

                    <TableCell className="text-right font-semibold">
                      S/ {Number(quote.total).toFixed(2)}
                    </TableCell>

                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => onView(quote)}
                        title="Ver cotización"
                      >
                        <Eye className="h-4 w-4" />
                      </Button>

                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => onDelete(quote)}
                        className="text-red-600 hover:text-red-700"
                        title="Eliminar cotización"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>

        <div className="mt-5 flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            Página {page} de {totalPages}
          </p>

          <div className="flex gap-2">
            <Button
              variant="outline"
              disabled={page === 1 || loading}
              onClick={() => setPage((value) => value - 1)}
            >
              <ChevronLeft className="mr-2 h-4 w-4" />
              Anterior
            </Button>

            <Button
              variant="outline"
              disabled={page === totalPages || loading}
              onClick={() => setPage((value) => value + 1)}
            >
              Siguiente
              <ChevronRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default QuotesTable;