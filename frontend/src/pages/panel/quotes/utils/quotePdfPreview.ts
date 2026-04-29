import api from "@/api/axios";

export const getQuotePdfUrl = async (id: number) => {
  try {
    const response = await api.get(`/quotes/${id}/pdf`, {
      responseType: "blob",
    });

    return URL.createObjectURL(new Blob([response.data]));
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  } catch (error: any) {
    if (error?.response?.data instanceof Blob) {
      const text = await error.response.data.text();

      try {
        const json = JSON.parse(text);
        throw { response: { data: json } };
      } catch {
        throw error;
      }
    }

    throw error;
  }
};