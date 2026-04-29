import api from "@/api/axios";

export const downloadQuotePdf = async (id: number) => {
  const response = await api.get(`/quotes/${id}/pdf`, {
    responseType: "blob",
  });

  const url = window.URL.createObjectURL(new Blob([response.data]));
  const link = document.createElement("a");

  link.href = url;
  link.setAttribute("download", `cotizacion-${id}.pdf`);

  document.body.appendChild(link);
  link.click();
  link.remove();
};