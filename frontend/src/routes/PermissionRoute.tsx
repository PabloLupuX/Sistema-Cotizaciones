import { Navigate } from "react-router-dom";
import { useEffect, useState } from "react";
import type { ReactNode } from "react";

type PermissionRouteProps = {
  children: ReactNode;
  permission: string;
};

const getPermissions = (): string[] => {
  const storedPermissions = localStorage.getItem("permissions");

  try {
    return storedPermissions ? JSON.parse(storedPermissions) : [];
  } catch {
    return [];
  }
};

function PermissionRoute({ children, permission }: PermissionRouteProps) {
  const [permissions, setPermissions] = useState<string[]>(getPermissions);
  const [wasAllowed, setWasAllowed] = useState(
    getPermissions().includes(permission)
  );

  useEffect(() => {
    const syncPermissions = () => {
      const updatedPermissions = getPermissions();

      setPermissions(updatedPermissions);

      if (updatedPermissions.includes(permission)) {
        setWasAllowed(true);
      }
    };

    window.addEventListener("auth-updated", syncPermissions);
    window.addEventListener("storage", syncPermissions);

    return () => {
      window.removeEventListener("auth-updated", syncPermissions);
      window.removeEventListener("storage", syncPermissions);
    };
  }, [permission]);

  const hasPermission = permissions.includes(permission);

  if (!hasPermission) {
    return <Navigate to={wasAllowed ? "/dashboard" : "/403"} replace />;
  }

  return <>{children}</>;
}

export default PermissionRoute;