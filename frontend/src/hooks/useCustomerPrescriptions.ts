import { useQuery } from "@tanstack/react-query";
import { api } from "@/services/api";
import { Prescription } from "./useBillingData";

export function useCustomerPrescriptions() {
  return useQuery({
    queryKey: ["customer-prescriptions"],
    queryFn: async () => {
      const { data } = await api.get<{ prescriptions: Prescription[] }>("/customer/prescriptions");
      return data.prescriptions;
    },
  });
}
