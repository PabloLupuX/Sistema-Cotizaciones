import { Pencil, ShieldCheck } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Trash } from "lucide-react";
import type { Role } from "../types";

type Props = {
  roles: Role[];
  loading: boolean;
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

function RolesTable({ roles, loading, onEdit, onDelete }: Props) {
  return (
    <Card className="rounded-3xl">
      <CardContent className="p-5">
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
                [...Array(4)].map((_, index) => (
                  <TableRow key={index}>
                    <TableCell>
                      <Skeleton className="h-4 w-[120px]" />
                    </TableCell>

                    <TableCell>
                      <div className="flex flex-wrap gap-2">
                        <Skeleton className="h-6 w-[100px] rounded-full" />
                        <Skeleton className="h-6 w-[120px] rounded-full" />
                      </div>
                    </TableCell>

                    <TableCell className="text-right">
                      <Skeleton className="ml-auto h-8 w-8 rounded-md" />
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
                  const isAdminRole = role.id === 1 || role.name.toLowerCase() === "admin";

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
                          title="Eliminar rol"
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
      </CardContent>
    </Card>
  );
}

export default RolesTable;