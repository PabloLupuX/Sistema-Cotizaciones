export type Permission = {
  id: number;
  name: string;
};

export type Role = {
  id: number;
  name: string;
  permissions: Permission[];
};

export type RoleForm = {
  name: string;
  permissionIds: number[];
};

export const initialRoleForm: RoleForm = {
  name: "",
  permissionIds: [],
};