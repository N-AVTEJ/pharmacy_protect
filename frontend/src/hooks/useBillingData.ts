import { useQuery } from "@tanstack/react-query";
import { api } from "@/services/api";
import { type Medicine } from "./useMedicines";
import { type Customer } from "./useCustomers";

export interface Prescription {
  Pres_ID: string;
  Customer_ID: number;
  Doctor_Name: string;
  Date: string;
}

export interface BillingData {
  medicines: Medicine[];
  customers: Customer[];
  prescriptions: Prescription[];
}

export function useBillingData() {
  return useQuery({
    queryKey: ["billing-data"],
    queryFn: async () => {
      const { data } = await api.get<BillingData>("/sales/billing");
      return data;
    },
  });
}
