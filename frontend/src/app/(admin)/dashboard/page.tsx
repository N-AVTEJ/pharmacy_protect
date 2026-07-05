"use client";

import { useDashboardStats } from "@/hooks/useDashboard";
import { KPICard } from "@/components/dashboard/KPICard";
import { Pill, Users, DollarSign, PackageOpen, AlertTriangle } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

export default function DashboardPage() {
  const { data, isLoading, error } = useDashboardStats();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (error || !data || !data.stats) {
    return (
      <div className="p-8">
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>No dashboard data available</AlertTitle>
          <AlertDescription>
            Could not retrieve analytics data. Make sure you are logged in and the backend server is running.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  const { stats, expiring_soon, recent_sales } = data;

  return (
    <div className="space-y-10">
      <header className="flex justify-between items-center">
        <div>
          <h1 className="text-4xl font-extrabold font-heading tracking-tighter">Dashboard</h1>
          <p className="text-muted-foreground font-medium">Welcome back. Here is your pharmacy overview.</p>
        </div>
        <Button size="lg" className="rounded-2xl font-semibold shadow-lg shadow-primary/20">
          New Prescription
        </Button>
      </header>

      {/* KPIs */}
      <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <KPICard
          title="Total Medicines"
          value={Number(stats.total_medicines).toLocaleString()}
          icon={<Pill className="w-6 h-6" />}
          trend={{ value: "+5%", isPositive: true }}
        />
        <KPICard
          title="Total Customers"
          value={Number(stats.total_customers).toLocaleString()}
          icon={<Users className="w-6 h-6" />}
          trend={{ value: "+2%", isPositive: true }}
        />
        <KPICard
          title="Today's Revenue"
          value={`$${Number(stats.today_sales).toLocaleString()}`}
          icon={<DollarSign className="w-6 h-6" />}
          trend={{ value: "+12%", isPositive: true }}
        />
        <KPICard
          title="Inventory Value"
          value={`$${Number(stats.inventory_value).toLocaleString()}`}
          icon={<PackageOpen className="w-6 h-6" />}
          variant="primary"
        />
      </section>

      {/* Secondary Sections */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Urgent Alerts */}
        {expiring_soon.length > 0 && (
          <div className="bg-destructive/10 p-8 rounded-2xl relative overflow-hidden border border-destructive/20 shadow-sm">
            <div className="relative z-10">
              <div className="flex items-center gap-3 text-destructive mb-6">
                <AlertTriangle className="h-6 w-6" />
                <h3 className="text-xl font-bold font-heading">Urgent Expiry Alert</h3>
              </div>
              <div className="space-y-4">
                {expiring_soon.slice(0, 3).map((item) => (
                  <div key={item.Name} className="bg-white/60 dark:bg-black/20 backdrop-blur-md p-4 rounded-xl flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-lg bg-destructive/10 text-destructive flex items-center justify-center">
                        <Pill className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="font-bold text-sm">{item.Name}</p>
                        <p className="text-xs text-muted-foreground">{item.Days_Left} days left</p>
                      </div>
                    </div>
                    <Button variant="destructive" size="sm" className="rounded-lg font-bold">Action</Button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Recent Sales Table */}
        <div className="bg-card p-8 rounded-2xl border border-border shadow-sm">
          <h2 className="text-xl font-bold font-heading mb-6">Recent Transactions</h2>
          <div className="space-y-4">
            {recent_sales.slice(0, 5).map((sale) => (
              <div key={sale.Sale_ID} className="flex justify-between items-center py-2 border-b border-border last:border-0">
                <div>
                  <p className="font-bold text-sm">{sale.Medicine}</p>
                  <p className="text-xs text-muted-foreground">{sale.Customer} • Qty: {sale.Qty}</p>
                </div>
                <div className="font-bold font-heading">
                  ${Number(sale.Total_Price).toFixed(2)}
                </div>
              </div>
            ))}
          </div>
        </div>

      </section>
    </div>
  );
}
