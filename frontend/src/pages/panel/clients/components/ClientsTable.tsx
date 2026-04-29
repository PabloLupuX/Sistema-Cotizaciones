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
import { ChevronLeft, ChevronRight, Pencil, Search, Trash2 } from "lucide-react";
import type { Client } from "../types";

type Props = {
  clients: Client[];
  search: string;
  setSearch: (value: string) => void;
  clientTypeFilter: string;
  setClientTypeFilter: (value: string) => void;
  loading: boolean;
  page: number;
  totalPages: number;
  setPage: React.Dispatch<React.SetStateAction<number>>;
  onEdit: (client: Client) => void;
  onDelete: (client: Client) => void;
};

function ClientsTable({
  clients,
  search,
  setSearch,
  clientTypeFilter,
  setClientTypeFilter,
  loading,
  page,
  totalPages,
  setPage,
  onEdit,
  onDelete,
}: Props) {
  return (
    <Card className="rounded-3xl">
      <CardContent className="p-5">
        <div className="mb-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="relative w-full max-w-md">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

            <Input
              placeholder="Buscar por nombre, razón social, documento, teléfono o correo..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-10 pl-10"
            />
          </div>

          <select
            value={clientTypeFilter}
            onChange={(e) => setClientTypeFilter(e.target.value)}
            className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm outline-none md:w-44"
          >
            <option value="">Todos</option>
            <option value="PERSON">Personas</option>
            <option value="COMPANY">Empresas</option>
          </select>
        </div>

        <div className="overflow-hidden border  rounded-2xl">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Cliente</TableHead>
                <TableHead>Documento</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead>Contacto</TableHead>
                <TableHead>Dirección</TableHead>
                <TableHead className="text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {loading ? (
                [...Array(5)].map((_, i) => (
                  <TableRow key={i}>
                    <TableCell>
                      <Skeleton className="mb-2 h-4 w-[160px]" />
                      <Skeleton className="h-3 w-[90px]" />
                    </TableCell>

                    <TableCell>
                      <Skeleton className="mb-2 h-4 w-[120px]" />
                      <Skeleton className="h-3 w-[90px]" />
                    </TableCell>

                    <TableCell>
                      <Skeleton className="h-6 w-[90px] rounded-full" />
                    </TableCell>

                    <TableCell>
                      <Skeleton className="mb-2 h-4 w-[130px]" />
                      <Skeleton className="h-3 w-[160px]" />
                    </TableCell>

                    <TableCell>
                      <Skeleton className="h-4 w-[180px]" />
                    </TableCell>

                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Skeleton className="h-8 w-8 rounded-md" />
                        <Skeleton className="h-8 w-8 rounded-md" />
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              ) : clients.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={6}
                    className="py-10 text-center text-muted-foreground"
                  >
                    No hay clientes registrados.
                  </TableCell>
                </TableRow>
              ) : (
                clients.map((client) => (
                  <TableRow key={client.id}>
                    <TableCell>
                      <p className="font-medium">{client.fullName}</p>
                      <p className="text-xs text-muted-foreground">
                        ID #{client.id}
                      </p>
                    </TableCell>

                    <TableCell>
                      <p className="font-medium">{client.documentNumber}</p>
                      <p className="text-xs text-muted-foreground">
                        {client.documentType}
                      </p>
                    </TableCell>

                    <TableCell>
                      <Badge variant="secondary" className="rounded-full">
                        {client.clientType === "PERSON" ? "Persona" : "Empresa"}
                      </Badge>
                    </TableCell>

                    <TableCell>
                      <p className="font-medium">{client.phone || "-"}</p>
                      <p className="text-xs text-muted-foreground">
                        {client.email || "Sin correo"}
                      </p>
                    </TableCell>

                    <TableCell className="max-w-[220px] truncate">
                      {client.address || "-"}
                    </TableCell>

                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => onEdit(client)}
                        title="Editar cliente"
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>

                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => onDelete(client)}
                        className="text-red-600 hover:text-red-700"
                        title="Eliminar cliente"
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

export default ClientsTable;