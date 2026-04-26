export type ProductType = "Product" | "Service";

export type Product = {
  id: number;
  name: string;
  description?: string | null;
  type: ProductType;
  unit: string;
  basePrice: number;
  sku?: string | null;
  isActive: boolean;
};

export type ProductForm = {
  name: string;
  description: string;
  type: ProductType;
  unit: string;
  basePrice: number;
  sku: string;
  isActive: boolean;
};

export const initialProductForm: ProductForm = {
  name: "",
  description: "",
  type: "Product",
  unit: "unidad",
  basePrice: 0,
  sku: "",
  isActive: true,
};