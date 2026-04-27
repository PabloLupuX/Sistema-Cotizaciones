import { useEffect, useState } from "react";

import type {
  ClientOption,
  ProductOption,
  QuoteForm,
  QuoteItemForm,
} from "../types";

import type { ClientForm } from "../../clients/types";
import { initialClientForm } from "../../clients/types";
import ClientFormDialog from "../../clients/components/ClientFormDialog";

import type { ProductForm } from "../../products/types";
import { initialProductForm } from "../../products/types";
import ProductFormDialog from "../../products/components/ProductFormDialog";

import api from "@/api/axios";
import { toast } from "sonner";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Trash2, UserPlus, PackagePlus } from "lucide-react";

type Props = {
  open: boolean;
  setOpen: (open: boolean) => void;
  form: QuoteForm;
  setForm: React.Dispatch<React.SetStateAction<QuoteForm>>;
  clients: ClientOption[];
  products: ProductOption[];
  saving: boolean;
  onSubmit: () => void;
};

function QuoteFormDialog({
  open,
  setOpen,
  form,
  setForm,
  clients,
  products,
  saving,
  onSubmit,
}: Props) {
  const [localClients, setLocalClients] = useState<ClientOption[]>(clients);
  const [localProducts, setLocalProducts] = useState<ProductOption[]>(products);

  const [clientSearch, setClientSearch] = useState("");
  const [showClientOptions, setShowClientOptions] = useState(false);

  const [clientOpen, setClientOpen] = useState(false);
  const [savingClient, setSavingClient] = useState(false);
  const [clientForm, setClientForm] = useState<ClientForm>(initialClientForm);

  const [productOpen, setProductOpen] = useState(false);
  const [savingProduct, setSavingProduct] = useState(false);
  const [productForm, setProductForm] =
    useState<ProductForm>(initialProductForm);

  const [selectedItemIndex, setSelectedItemIndex] = useState<number | null>(
    null
  );

  useEffect(() => {
    setLocalClients(clients);
  }, [clients]);

  useEffect(() => {
    setLocalProducts(products);
  }, [products]);

  const selectedClient = localClients.find(
    (client) => Number(client.id) === Number(form.clientId)
  );

  const filteredClients = localClients.filter((client) => {
    const text = `${client.fullName} ${client.documentType} ${client.documentNumber}`;
    return text.toLowerCase().includes(clientSearch.toLowerCase());
  });

  useEffect(() => {
    if (selectedClient) {
      setClientSearch(
        `${selectedClient.fullName} - ${selectedClient.documentType} ${selectedClient.documentNumber}`
      );
    }

    if (!form.clientId) {
      setClientSearch("");
    }
  }, [form.clientId, localClients]);

  const subtotal = form.items.reduce(
    (sum, item) => sum + Number(item.quantity || 0) * Number(item.price || 0),
    0
  );

  const discount = Number(form.discount || 0);
  const taxableBase = subtotal - discount > 0 ? subtotal - discount : 0;
  const tax = taxableBase * 0.18;
  const total = taxableBase + tax;

  const handleChange = (
    field: keyof QuoteForm,
    value: string | number | QuoteItemForm[]
  ) => {
    setForm((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const normalizeProduct = (
    createdProduct: any,
    fallback: ProductForm
  ): ProductOption => {
    const data =
      createdProduct?.data ??
      createdProduct?.product ??
      createdProduct?.Product ??
      createdProduct;

    return {
      id: Number(data?.id ?? data?.Id ?? 0),
      name: data?.name ?? data?.Name ?? fallback.name,
      type: data?.type ?? data?.Type ?? fallback.type,
      unit: data?.unit ?? data?.Unit ?? fallback.unit,
      basePrice: Number(
        data?.basePrice ??
          data?.BasePrice ??
          data?.base_price ??
          fallback.basePrice ??
          0
      ),
      isActive: data?.isActive ?? data?.IsActive ?? true,
    };
  };

  const validateQuoteBeforeSubmit = () => {
    if (!form.clientId || Number(form.clientId) <= 0) {
      toast.error("Selecciona un cliente");
      return;
    }

    if (form.items.length === 0) {
      toast.error("Agrega al menos un producto o servicio");
      return;
    }

    const hasNoProduct = form.items.some(
      (item) =>
        !item.productId ||
        Number(item.productId) <= 0 ||
        Number.isNaN(Number(item.productId))
    );

    if (hasNoProduct) {
      toast.error("Todos los items deben tener un producto o servicio");
      return;
    }

    const hasInvalidQuantity = form.items.some(
      (item) => Number(item.quantity) <= 0
    );

    if (hasInvalidQuantity) {
      toast.error("La cantidad debe ser mayor a 0");
      return;
    }

    const hasInvalidPrice = form.items.some((item) => Number(item.price) <= 0);

    if (hasInvalidPrice) {
      toast.error("Todos los productos deben tener precio mayor a 0");
      return;
    }

    onSubmit();
  };

  const openCreateClient = () => {
    setClientForm(initialClientForm);
    setClientOpen(true);
  };

  const openCreateProduct = (index: number) => {
    setSelectedItemIndex(index);
    setProductForm(initialProductForm);
    setProductOpen(true);
  };

  const handleCreateClient = async () => {
    try {
      setSavingClient(true);

      const payload = {
        ...clientForm,
        documentNumber: clientForm.documentNumber.trim(),
        firstName:
          clientForm.clientType === "PERSON"
            ? clientForm.firstName.trim()
            : null,
        lastName:
          clientForm.clientType === "PERSON"
            ? clientForm.lastName.trim()
            : null,
        businessName:
          clientForm.clientType === "COMPANY"
            ? clientForm.businessName.trim()
            : null,
        tradeName:
          clientForm.clientType === "COMPANY"
            ? clientForm.tradeName.trim()
            : null,
        phone: clientForm.phone.trim(),
        email: clientForm.email.trim(),
        address: clientForm.address.trim(),
      };

      const response = await api.post("/clients", payload);
      const createdClient = response.data?.data ?? response.data;

      const fullName =
        createdClient.fullName ??
        createdClient.FullName ??
        `${createdClient.firstName ?? createdClient.FirstName ?? ""} ${
          createdClient.lastName ?? createdClient.LastName ?? ""
        }`.trim() ??
        createdClient.businessName ??
        createdClient.BusinessName;

      const newClient: ClientOption = {
        id: createdClient.id ?? createdClient.Id,
        fullName,
        documentType:
          createdClient.documentType ?? createdClient.DocumentType ?? "",
        documentNumber:
          createdClient.documentNumber ?? createdClient.DocumentNumber ?? "",
      };

      setLocalClients((prev) => [newClient, ...prev]);

      setForm((prev) => ({
        ...prev,
        clientId: newClient.id,
      }));

      setClientSearch(
        `${newClient.fullName} - ${newClient.documentType} ${newClient.documentNumber}`
      );

      setClientOpen(false);
      setClientForm(initialClientForm);

      toast.success("Cliente creado y seleccionado correctamente");
    } catch (error: any) {
      toast.error(
        error.response?.data?.message ?? "Error al registrar el cliente"
      );
    } finally {
      setSavingClient(false);
    }
  };

  const handleCreateProduct = async () => {
    try {
      const price = Number(productForm.basePrice || 0);

      if (!productForm.name.trim()) {
        toast.error("Ingresa el nombre del producto o servicio");
        return;
      }

      if (price <= 0) {
        toast.error("El precio base debe ser mayor a 0");
        return;
      }

      setSavingProduct(true);

      const payload: ProductForm = {
        name: productForm.name.trim(),
        sku: productForm.sku.trim(),
        description: productForm.description.trim(),
        type: productForm.type,
        unit: productForm.unit,
        basePrice: price,
        isActive: true,
      };

      const response = await api.post("/products", payload);
      const createdProduct = response.data?.data ?? response.data;

      let newProduct = normalizeProduct(createdProduct, payload);

      if (!newProduct.id || Number.isNaN(newProduct.id)) {
        const listResponse = await api.get("/products", {
          params: {
            search: payload.name,
            page: 1,
            perPage: 10,
          },
        });

        const productsList = listResponse.data?.data ?? listResponse.data ?? [];

        const foundProduct = productsList.find(
          (p: any) =>
            String(p.name ?? p.Name ?? "").toLowerCase().trim() ===
            payload.name.toLowerCase().trim()
        );

        if (!foundProduct) {
          toast.error("El producto se creó, pero no se pudo obtener su ID");
          return;
        }

        newProduct = normalizeProduct(foundProduct, payload);
      }

      setLocalProducts((prev) => [
        newProduct,
        ...prev.filter((p) => Number(p.id) !== Number(newProduct.id)),
      ]);

      if (selectedItemIndex !== null) {
        setForm((prev) => {
          const items = [...prev.items];

          items[selectedItemIndex] = {
            ...items[selectedItemIndex],
            productId: Number(newProduct.id),
            name: newProduct.name,
            unit: newProduct.unit,
            quantity: items[selectedItemIndex]?.quantity || 1,
            price: Number(newProduct.basePrice),
          };

          return {
            ...prev,
            items,
          };
        });
      }

      setProductOpen(false);
      setProductForm(initialProductForm);
      setSelectedItemIndex(null);

      toast.success("Producto o servicio creado y seleccionado");
    } catch (error: any) {
      toast.error(
        error.response?.data?.message ??
          "Error al registrar el producto o servicio"
      );
    } finally {
      setSavingProduct(false);
    }
  };

  const addItem = () => {
    setForm((prev) => ({
      ...prev,
      items: [
        ...prev.items,
        {
          productId: 0,
          name: "",
          unit: "",
          quantity: 1,
          price: 0,
        },
      ],
    }));
  };

  const removeItem = (index: number) => {
    setForm((prev) => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index),
    }));
  };

  const updateItem = (
    index: number,
    field: keyof QuoteItemForm,
    value: string | number
  ) => {
    setForm((prev) => {
      const items = [...prev.items];
      const current = { ...items[index] };

      if (field === "productId") {
        const productId = Number(value);

        const product = localProducts.find(
          (p) => Number(p.id) === productId
        );

        items[index] = {
          ...current,
          productId,
          name: product?.name ?? "",
          unit: product?.unit ?? "",
          price: Number(product?.basePrice ?? 0),
        };
      } else if (field === "price") {
        items[index] = {
          ...current,
          price: Number(value) < 0 ? 0 : Number(value),
        };
      } else if (field === "quantity") {
        items[index] = {
          ...current,
          quantity: Number(value) < 1 ? 1 : Number(value),
        };
      } else {
        items[index] = {
          ...current,
          [field]: value,
        };
      }

      return {
        ...prev,
        items,
      };
    });
  };

  return (
    <>
      <Dialog
        open={open}
        onOpenChange={(value) => {
          setOpen(value);

          if (!value) {
            setShowClientOptions(false);
          }
        }}
      >
        <DialogContent className="w-[95vw] !max-w-[1100px] rounded-3xl p-0">
          <div className="max-h-[88vh] overflow-y-auto">
            <div className="border-b px-10 py-7">
              <DialogHeader>
                <DialogTitle className="text-2xl font-bold">
                  Nueva cotización
                </DialogTitle>

                <DialogDescription className="text-sm">
                  Selecciona un cliente, agrega productos o servicios y verifica
                  los totales antes de guardar.
                </DialogDescription>
              </DialogHeader>
            </div>

            <div className="grid gap-6 px-10 py-7 md:grid-cols-3">
              <div className="space-y-2 md:col-span-2">
                <div className="flex items-center justify-between gap-3">
                  <label className="text-sm font-medium">Cliente</label>

                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={openCreateClient}
                  >
                    <UserPlus className="mr-2 h-4 w-4" />
                    Nuevo cliente
                  </Button>
                </div>

                <div className="relative">
                  <Input
                    value={clientSearch}
                    onFocus={() => setShowClientOptions(true)}
                    onChange={(e) => {
                      setClientSearch(e.target.value);
                      setShowClientOptions(true);

                      setForm((prev) => ({
                        ...prev,
                        clientId: 0,
                      }));
                    }}
                    placeholder="Buscar cliente por nombre o documento..."
                    className="h-12"
                  />

                  {showClientOptions && (
                    <div className="absolute z-50 mt-2 max-h-64 w-full overflow-y-auto rounded-xl border bg-background shadow-lg">
                      {filteredClients.length === 0 ? (
                        <div className="px-4 py-3 text-sm text-muted-foreground">
                          No se encontraron clientes.
                        </div>
                      ) : (
                        filteredClients.map((client) => (
                          <button
                            key={client.id}
                            type="button"
                            onClick={() => {
                              setForm((prev) => ({
                                ...prev,
                                clientId: client.id,
                              }));

                              setClientSearch(
                                `${client.fullName} - ${client.documentType} ${client.documentNumber}`
                              );

                              setShowClientOptions(false);
                            }}
                            className="w-full px-4 py-3 text-left text-sm hover:bg-muted"
                          >
                            <p className="font-medium">{client.fullName}</p>
                            <p className="text-xs text-muted-foreground">
                              {client.documentType} {client.documentNumber}
                            </p>
                          </button>
                        ))
                      )}
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">
                  Fecha de vencimiento
                </label>
                <Input
                  type="date"
                  value={form.expirationDate}
                  onChange={(e) =>
                    handleChange("expirationDate", e.target.value)
                  }
                  className="h-12"
                />
              </div>

              <div className="space-y-2 md:col-span-3">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium">
                    Productos / Servicios
                  </label>

                  <Button type="button" variant="outline" onClick={addItem}>
                    <Plus className="mr-2 h-4 w-4" />
                    Agregar item
                  </Button>
                </div>

                <div className="overflow-hidden rounded-md border">
                  <div className="grid grid-cols-12 gap-3 border-b bg-muted/40 px-4 py-3 text-xs font-medium text-muted-foreground">
                    <div className="col-span-5">Producto / Servicio</div>
                    <div className="col-span-2">Unidad</div>
                    <div className="col-span-1">Cant.</div>
                    <div className="col-span-2">Precio</div>
                    <div className="col-span-1 text-right">Total</div>
                    <div className="col-span-1 text-right">Acc.</div>
                  </div>

                  {form.items.length === 0 ? (
                    <div className="px-4 py-8 text-center text-sm text-muted-foreground">
                      Aún no has agregado productos o servicios.
                    </div>
                  ) : (
                    form.items.map((item, index) => (
                      <div
                        key={index}
                        className="grid grid-cols-12 gap-3 border-b px-4 py-3 last:border-b-0"
                      >
                        <div className="col-span-5 flex gap-2">
                          <select
                            value={item.productId}
                            onChange={(e) =>
                              updateItem(
                                index,
                                "productId",
                                Number(e.target.value)
                              )
                            }
                            className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm outline-none"
                          >
                            <option value={0}>Seleccione</option>

                            {localProducts
                              .filter((p) => p.isActive)
                              .map((product) => (
                                <option key={product.id} value={product.id}>
                                  {product.name || "Sin nombre"}
                                </option>
                              ))}
                          </select>

                          <Button
                            type="button"
                            variant="outline"
                            size="icon"
                            onClick={() => openCreateProduct(index)}
                            title="Crear producto o servicio"
                          >
                            <PackagePlus className="h-4 w-4" />
                          </Button>
                        </div>

                        <div className="col-span-2">
                          <Input
                            value={item.unit ?? ""}
                            readOnly
                            className="h-10"
                          />
                        </div>

                        <div className="col-span-1">
                          <Input
                            type="number"
                            min="1"
                            value={item.quantity}
                            onChange={(e) =>
                              updateItem(
                                index,
                                "quantity",
                                Number(e.target.value)
                              )
                            }
                            className="h-10"
                          />
                        </div>

                        <div className="col-span-2">
                          <Input
                            type="number"
                            min="0.01"
                            step="0.01"
                            value={item.price}
                            onChange={(e) =>
                              updateItem(
                                index,
                                "price",
                                Number(e.target.value)
                              )
                            }
                            className="h-10"
                          />
                        </div>

                        <div className="col-span-1 flex items-center justify-end text-sm font-semibold">
                          S/{" "}
                          {(
                            Number(item.quantity || 0) *
                            Number(item.price || 0)
                          ).toFixed(2)}
                        </div>

                        <div className="col-span-1 text-right">
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => removeItem(index)}
                            className="text-red-600 hover:text-red-700"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="space-y-2 md:col-span-2">
                <label className="text-sm font-medium">Observaciones</label>
                <textarea
                  value={form.notes}
                  onChange={(e) => handleChange("notes", e.target.value)}
                  placeholder="Condiciones, detalles o comentarios de la cotización"
                  className="min-h-32 w-full resize-none rounded-md border border-input bg-background px-3 py-3 text-sm outline-none"
                />
              </div>

              <div className="rounded-2xl border bg-muted/30 p-5">
                <h3 className="mb-4 font-semibold">Resumen</h3>

                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Subtotal</span>
                    <span>S/ {subtotal.toFixed(2)}</span>
                  </div>

                  <div className="flex items-center justify-between gap-3">
                    <span className="text-muted-foreground">Descuento</span>
                    <Input
                      type="number"
                      min="0"
                      step="0.01"
                      value={form.discount}
                      onChange={(e) =>
                        handleChange("discount", Number(e.target.value))
                      }
                      className="h-9 w-28 text-right"
                    />
                  </div>

                  <div className="flex justify-between">
                    <span className="text-muted-foreground">IGV 18%</span>
                    <span>S/ {tax.toFixed(2)}</span>
                  </div>

                  <div className="border-t pt-3">
                    <div className="flex justify-between text-lg font-bold">
                      <span>Total</span>
                      <span>S/ {total.toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="sticky bottom-0 flex justify-end gap-3 border-t bg-background px-10 py-5">
              <Button
                type="button"
                variant="outline"
                disabled={saving}
                onClick={() => {
                  setOpen(false);
                  setShowClientOptions(false);
                }}
              >
                Cancelar
              </Button>

              <Button
                type="button"
                disabled={saving}
                onClick={validateQuoteBeforeSubmit}
              >
                {saving ? "Guardando..." : "Crear cotización"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <ClientFormDialog
        open={clientOpen}
        setOpen={setClientOpen}
        editingClient={null}
        form={clientForm}
        setForm={setClientForm}
        saving={savingClient}
        onSubmit={handleCreateClient}
      />

      <ProductFormDialog
        open={productOpen}
        setOpen={setProductOpen}
        editingProduct={null}
        form={productForm}
        setForm={setProductForm}
        saving={savingProduct}
        onSubmit={handleCreateProduct}
      />
    </>
  );
}

export default QuoteFormDialog;