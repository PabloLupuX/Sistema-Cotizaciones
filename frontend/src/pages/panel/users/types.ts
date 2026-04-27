export type User = {
  id: number;
  username: string;
  name: string;
  email: string;
  birthDate: string | null;
  documentType: string;
  documentNumber: string;
  roleId: number;
  roleName: string;
  isOnline: boolean;
  isActive: boolean;
};

export type UserForm = {
    username: string;
    name: string;
    email: string;
    password: string;
    birthDate: string;
    documentType: string;
    documentNumber: string;
    roleId: number;
    isActive: boolean;
};

export const initialUserForm: UserForm = {
    username: "",
    name: "",
    email: "",
    password: "",
    birthDate: "",
    documentType: "DNI",
    documentNumber: "",
    roleId: 0,
    isActive: true,
};

export type Role = {
    id: number;
    name: string;
};