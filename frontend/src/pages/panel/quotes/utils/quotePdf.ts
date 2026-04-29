import api from "@/api/axios";

export const getQuotePdfBlob = async (id: number) => {
  const response = await api.get(`/quotes/${id}/pdf`, {
    responseType: "blob",
  });

  return response.data;
};

export const downloadBlobPdf = (blob: Blob, filename: string) => {
  const url = window.URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", filename);

  document.body.appendChild(link);
  link.click();
  link.remove();
};