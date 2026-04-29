import { useEffect } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Pencil,
  Search,
  ShieldCheck,
  Trash,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

import type { Role } from "../types";

type Props = {
  roles: Role[];
  search: string;
  setSearch: (value: string) => void;
  loading: boolean;
  page: number;
  totalPages: number;
  setPage: React.Dispatch<React.SetStateAction<number>>;
  onSearch: () => void;
  onEdit: (role: Role) => void;
  onDelete: (role: Role) => void;
};

const groupLabels: Record<string, string> = {
  user: "Usuarios",
  client: "Clientes",
  item: "Productos",
  quote: "Cotizaciones",
  role: "Roles",
  report: "Reportes",
  config: "Configuración",
};

const getAccessGroups = (permissions: Role["permissions"]) => {
  const groups = permissions.map((permission) => {
    const parts = permission.name.split("_");
    const groupKey = parts[1] ?? parts[0];

    return (
      groupLabels[groupKey] ??
      groupKey.charAt(0).toUpperCase() + groupKey.slice(1)
    );
  });

  return [...new Set(groups)];
};

function RolesTable({
  roles,
  search,
  setSearch,
  loading,
  page,
  totalPages,
  setPage,
  onSearch,
  onEdit,
  onDelete,
}: Props) {
  useEffect(() => {
    const timer = setTimeout(() => {
      setPage(1);
      onSearch();
    }, 400);

    return () => clearTimeout(timer);
  }, [search]);

  return (
    <Card className="rounded-3xl">
      <CardContent className="p-5">
        <div className="mb-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
  <div className="relative w-full max-w-md">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />

            <Input
              placeholder="Buscar por rol o permiso..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10 h-10"
            />
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Rol</TableHead>
                <TableHead>Accesos</TableHead>
                <TableHead className="text-right">Acciones</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {loading ? (
                [...Array(5)].map((_, index) => (
                  <TableRow key={index}>
                    <TableCell>
                      <Skeleton className="mb-2 h-4 w-[120px]" />
                      <Skeleton className="h-3 w-[70px]" />
                    </TableCell>

                    <TableCell>
                      <div className="flex flex-wrap gap-2">
                        <Skeleton className="h-6 w-[100px] rounded-full" />
                        <Skeleton className="h-6 w-[120px] rounded-full" />
                        <Skeleton className="h-6 w-[90px] rounded-full" />
                      </div>
                    </TableCell>

                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Skeleton className="h-8 w-8 rounded-md" />
                        <Skeleton className="h-8 w-8 rounded-md" />
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              ) : roles.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={3}
                    className="py-10 text-center text-muted-foreground"
                  >
                    No hay roles registrados.
                  </TableCell>
                </TableRow>
              ) : (
                roles.map((role) => {
                  const accessGroups = getAccessGroups(role.permissions);
                  const isAdminRole =
                    role.id === 1 || role.name.toLowerCase() === "admin";

                  return (
                    <TableRow key={role.id}>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <div>
                            <p className="font-medium">{role.name}</p>
                            <p className="text-xs text-muted-foreground">
                              ID #{role.id}
                            </p>
                          </div>

                          {isAdminRole && (
                            <Badge className="rounded-full" variant="default">
                              <ShieldCheck className="mr-1 h-3 w-3" />
                              Protegido
                            </Badge>
                          )}
                        </div>
                      </TableCell>

                      <TableCell>
                        <div className="flex flex-wrap gap-2">
                          {accessGroups.length > 0 ? (
                            accessGroups.map((group) => (
                              <Badge
                                key={group}
                                variant="secondary"
                                className="rounded-full"
                              >
                                {group}
                              </Badge>
                            ))
                          ) : (
                            <span className="text-sm text-muted-foreground">
                              Sin accesos
                            </span>
                          )}
                        </div>
                      </TableCell>

                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => onEdit(role)}
                          title={
                            isAdminRole
                              ? "El rol administrador no se puede modificar"
                              : "Editar rol"
                          }
                          disabled={isAdminRole}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>

                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => onDelete(role)}
                          disabled={isAdminRole}
                          className="text-red-600 hover:text-red-700"
                          title={
                            isAdminRole
                              ? "El rol administrador no se puede eliminar"
                              : "Eliminar rol"
                          }
                        >
                          <Trash className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })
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

export default RolesTable;