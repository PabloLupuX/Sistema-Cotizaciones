export type QuoteStatus = "PENDING" | "APPROVED" | "REJECTED" | "CANCELLED";

export type QuoteClient = {
  id: number;
  clientType: string;
  documentType: string;
  documentNumber: string;
  fullName: string;
};

export type Quote = {
  id: number;
  number: string;
  status: QuoteStatus;
  issueDate: string;
  expirationDate: string;
  subtotal: number;
  discount: number;
  tax: number;
  total: number;
  createdAt: string;
  client: QuoteClient;
};

export type QuoteDetailItem = {
  id: number;
  productId: number;
  name: string;
  unit: string;
  quantity: number;
  price: number;
  total: number;
};

export type QuoteDetail = Quote & {
  notes?: string | null;
  items: QuoteDetailItem[];
};

export type ClientOption = {
  id: number;
  fullName: string;
  documentType: string;
  documentNumber: string;
};

export type ProductOption = {
  id: number;
  name: string;
  type: string;
  unit: string;
  basePrice: number;
  isActive: boolean;
};

export type QuoteItemForm = {
  productId: number;
  name: string;
  unit: string;
  quantity: number;
  price: number;
};

export type QuoteForm = {
  clientId: number;
  expirationDate: string;
  discount: number;
  notes: string;
  items: QuoteItemForm[];
};

export const initialQuoteForm: QuoteForm = {
  clientId: 0,
  expirationDate: "",
  discount: 0,
  notes: "",
  items: [],
};