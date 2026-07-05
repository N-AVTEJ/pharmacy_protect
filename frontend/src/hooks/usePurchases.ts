import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/services/api";

export interface Purchase {
  Purchase_ID: number;
  Supplier_ID: number;
  Med_ID: number;
  Qty: number;
  Unit_Price: number;
  Date: string;
  Medicine_Name: string;
  Supplier_Name: string;
}

export function usePurchases() {
  return useQuery({
    queryKey: ["purchases"],
    queryFn: async () => {
      const { data } = await api.get<{ purchases: Purchase[] }>("/purchase");
      return data.purchases;
    },
  });
}

export const useAddPurchase = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (formData: FormData) => {
      const { data } = await api.post("/purchase/add", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["purchases"] });
      queryClient.invalidateQueries({ queryKey: ["medicines"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
};
