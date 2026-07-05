import { useQuery } from "@tanstack/react-query";
import { api } from "@/services/api";

type DashboardData = {
  stats: {
    total_medicines: number;
    low_stock: number;
    expired: number;
    total_customers: number;
    total_suppliers: number;
    today_sales: number;
    week_sales: number;
    month_sales: number;
    inventory_value: number;
  };
  recent_sales: any[];
  expiring_soon: any[];
  top_medicines: any[];
  top_customers: any[];
  sales_by_category: any[];
  daily_sales: any[];
  error?: string;
};

export const useDashboardStats = () => {
  return useQuery({
    queryKey: ["dashboard"],
    queryFn: async () => {
      const { data } = await api.get<DashboardData>("/dashboard");
      if (data.error) {
        throw new Error(data.error);
      }
      return data;
    },
  });
};
