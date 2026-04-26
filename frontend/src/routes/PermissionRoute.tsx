import { Navigate } from "react-router-dom";
import type { ReactNode } from "react";

type PermissionRouteProps = {
  children: ReactNode;
  permission: string;
};

function PermissionRoute({ children, permission }: PermissionRouteProps) {
  const storedPermissions = localStorage.getItem("permissions");

  let permissions: string[] = [];

  try {
    permissions = storedPermissions ? JSON.parse(storedPermissions) : [];
  } catch {
    permissions = [];
  }

  if (!permissions.includes(permission)) {
    return <Navigate to="/403" replace />;
  }

  return <>{children}</>;
}

export default PermissionRoute;