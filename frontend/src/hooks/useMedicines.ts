import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/services/api";

export type Medicine = {
  Med_ID: number;
  Name: string;
  Price: number;
  Stock: number;
  Category: string;
  Expiry_Date: string;
  Supplier_Name: string;
  Days_Until_Expiry: number;
};

type MedicinesResponse = {
  medicines: Medicine[];
  categories: string[];
};

export const useMedicines = (searchFragment?: string, categoryFilter?: string) => {
  return useQuery({
    queryKey: ["medicines", searchFragment, categoryFilter],
    queryFn: async () => {
      const { data } = await api.get<MedicinesResponse>("/medicines", {
        params: {
          search: searchFragment,
          category: categoryFilter,
        }
      });
      return data;
    },
  });
};

export const useDeleteMedicine = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const { data } = await api.get(`/medicines/delete/${id}`);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["medicines"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
};

export const useAddMedicine = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (formData: FormData) => {
      const { data } = await api.post("/medicines/add", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["medicines"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
};

export const useEditMedicine = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, formData }: { id: number; formData: FormData }) => {
      const { data } = await api.post(`/medicines/edit/${id}`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["medicines"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard"] });
    },
  });
};

