import { ReactNode } from "react";
import { useAuthStore } from "../../../storeAuth";

interface PermissionGuardProps {
  permission: string;
  children: ReactNode;
}

const PermissionGuard = ({ permission, children }: PermissionGuardProps) => {
  const hasPermission = useAuthStore.getState().hasPermission(permission);

  return hasPermission ? <>{children}</> : null;
};

export default PermissionGuard;
