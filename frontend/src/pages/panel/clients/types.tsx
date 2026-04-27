export type ClientType = "PERSON" | "COMPANY";
export type DocumentType = "DNI" | "RUC" | "CE";

export type Client = {
  id: number;
  clientType: ClientType;
  documentType: DocumentType;
  documentNumber: string;

  fullName: string;

  firstName?: string | null;
  lastName?: string | null;

  businessName?: string | null;
  tradeName?: string | null;

  phone?: string | null;
  email?: string | null;
  address?: string | null;

  createdAt: string;
};

export type ClientForm = {
  clientType: ClientType;
  documentType: DocumentType;
  documentNumber: string;

  firstName: string;
  lastName: string;

  businessName: string;
  tradeName: string;

  phone: string;
  email: string;
  address: string;
};

export const initialClientForm: ClientForm = {
  clientType: "PERSON",
  documentType: "DNI",
  documentNumber: "",

  firstName: "",
  lastName: "",

  businessName: "",
  tradeName: "",

  phone: "",
  email: "",
  address: "",
};