"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LayoutDashboard, Package, FileText, BarChart3, Settings, Users, Truck, ShoppingBag, LogOut } from "lucide-react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { api } from "@/services/api";

const navItems = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Inventory", href: "/medicines", icon: Package },
  { name: "Billing", href: "/sales/billing", icon: FileText },
  { name: "Purchases", href: "/purchase", icon: ShoppingBag },
  { name: "Customers", href: "/customers", icon: Users },
  { name: "Suppliers", href: "/suppliers", icon: Truck },
  { name: "Analytics", href: "/analytics", icon: BarChart3 },
];

export function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = async () => {
    try {
      await api.get("/logout");
      router.push("/login");
    } catch (error) {
      console.error("Logout failed:", error);
      // fallback redirect
      router.push("/login");
    }
  };

  return (
    <aside className="fixed left-0 top-0 h-full w-72 p-6 flex flex-col gap-4 bg-white/80 dark:bg-[#191c1e]/80 backdrop-blur-2xl shadow-[0_16px_48px_rgba(25,28,30,0.06)] z-50 rounded-r-3xl border-r border-border">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center overflow-hidden">
          <div className="w-full h-full text-primary flex items-center justify-center font-bold text-xl font-heading">
            C
          </div>
        </div>
        <div className="flex flex-col">
          <span className="text-xl font-bold text-primary font-heading">ClinicalSanctuary</span>
          <span className="text-xs font-medium text-muted-foreground font-sans">Chief Pharmacist</span>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 space-y-2">
        {navItems.map((item) => {
          const isActive = pathname === item.href || pathname?.startsWith(item.href + '/');
          
          return (
            <Link key={item.name} href={item.href} className="block relative">
              <motion.div
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-xl transition-colors font-sans text-sm font-medium z-10 relative",
                  isActive 
                    ? "text-primary dark:text-primary-foreground" 
                    : "text-muted-foreground hover:bg-muted/50"
                )}
              >
                {isActive && (
                  <motion.div
                    layoutId="active-nav-layer"
                    className="absolute inset-0 bg-primary/10 dark:bg-primary/20 rounded-xl -z-10"
                    transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                  />
                )}
                <item.icon className="w-5 h-5" />
                {item.name}
              </motion.div>
            </Link>
          );
        })}
      </nav>

      {/* Bottom Links */}
      <div className="mt-auto pt-6 space-y-2">
        <Link href="/settings" className="block relative">
          <motion.div
            whileHover={{ scale: 1.02 }}
            className="flex items-center gap-3 px-4 py-3 text-muted-foreground hover:bg-muted/50 transition-colors rounded-xl font-sans text-sm font-medium"
          >
            <Settings className="w-5 h-5" />
            Settings
          </motion.div>
        </Link>
        
        <button 
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-3 text-destructive hover:bg-destructive/10 transition-colors rounded-xl font-sans text-sm font-medium"
        >
          <LogOut className="w-5 h-5" />
          Logout
        </button>
      </div>
    </aside>
  );
}
