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
import { ChevronLeft, ChevronRight, Pencil, Search, Trash2 } from "lucide-react";
import type { User } from "../types";

type Props = {
  users: User[];
  search: string;
  setSearch: (value: string) => void;
  loading: boolean;
  page: number;
  totalPages: number;
  setPage: React.Dispatch<React.SetStateAction<number>>;
  onSearch: () => void;
  onEdit: (user: User) => void;
  onDelete: (user: User) => void;
};

function UsersTable({
  users,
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
              placeholder="Buscar por nombre, usuario, correo o documento..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-10 h-10"
            />
          </div>
        </div>

        <div className="overflow-hidden border  rounded-2xl">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Usuario</TableHead>
                <TableHead>Nombre / Documento</TableHead>
                <TableHead>Correo</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead>Online</TableHead>
                <TableHead>Rol</TableHead>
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
                      <Skeleton className="mb-2 h-4 w-[150px]" />
                      <Skeleton className="h-3 w-[110px]" />
                    </TableCell>

                    <TableCell>
                      <Skeleton className="h-4 w-[180px]" />
                    </TableCell>

                    <TableCell>
                      <Skeleton className="h-6 w-[100px] rounded-full" />
                    </TableCell>

                    <TableCell>
                      <Skeleton className="h-6 w-[80px] rounded-full" />
                    </TableCell>

                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Skeleton className="h-8 w-8 rounded-md" />
                        <Skeleton className="h-8 w-8 rounded-md" />
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              ) : users.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={6}
                    className="py-10 text-center text-muted-foreground"
                  >
                    No hay usuarios registrados.
                  </TableCell>
                </TableRow>
              ) : (
                users.map((user) => {
                  const isInitialAdmin = user.id === 1;

                  return (
                    <TableRow key={user.id}>
                      <TableCell>
                        <p className="font-medium">{user.username}</p>
                        <p className="text-xs text-muted-foreground">
                          ID #{user.id}
                        </p>
                      </TableCell>

                      <TableCell>
                        <p className="font-medium">{user.name}</p>
                        <p className="text-xs text-muted-foreground">
                          {user.documentType} {user.documentNumber}
                        </p>
                      </TableCell>

                      <TableCell>{user.email}</TableCell>

                      <TableCell>
                        <Badge className={user.isActive ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}>
                          {user.isActive ? "Activo" : "Inactivo"}
                        </Badge>
                      </TableCell>

                      <TableCell>
                        <Badge className={user.isOnline ? "bg-green-100 text-green-700" : "bg-slate-100 text-slate-500"}>
                          {user.isOnline ? "Conectado" : "Desconectado"}
                        </Badge>
                      </TableCell>

                      <TableCell>
                        <Badge variant="secondary" className="rounded-full">
                          {user.roleName}
                        </Badge>
                      </TableCell>

                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => onEdit(user)}
                          title="Editar usuario"
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>

                        <Button
                          variant="ghost"
                          size="icon"
                          disabled={isInitialAdmin}
                          onClick={() => onDelete(user)}
                          className={`${
                            isInitialAdmin
                              ? "text-muted-foreground"
                              : "text-red-600 hover:text-red-700"
                          } disabled:cursor-not-allowed disabled:opacity-50`}
                          title={
                            isInitialAdmin
                              ? "El usuario administrador inicial no se puede eliminar"
                              : "Eliminar usuario"
                          }
                        >
                          <Trash2 className="h-4 w-4" />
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

export default UsersTable;