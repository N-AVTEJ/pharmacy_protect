"use client";
import { HeartPulse, Search, MapPin, Menu, User, LogOut } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { api } from "@/services/api";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

export default function CustomerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();

  const handleLogout = async () => {
    try {
      await api.get("/logout");
      toast.success("Logged out successfully");
      router.push("/customer/login");
    } catch (error) {
      toast.error("Logout failed");
      router.push("/customer/login");
    }
  };
  return (
    <div className="min-h-screen bg-background">
      {/* Premium Customer Navbar */}
      <nav className="sticky top-0 z-50 w-full bg-white/80 dark:bg-[#191c1e]/80 backdrop-blur-xl border-b border-border shadow-[0_4px_24px_rgba(0,0,0,0.02)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            {/* Logo */}
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center text-secondary-foreground shadow-sm">
                <HeartPulse className="w-6 h-6" />
              </div>
              <span className="text-xl font-extrabold font-heading text-secondary-foreground">AetherHealth</span>
            </div>
            
            {/* Nav Links - Desktop */}
            <div className="hidden md:flex items-center gap-8">
              <Link href="/customer/dashboard" className="text-sm font-bold text-secondary-foreground">Home</Link>
              <Link href="/customer/stores" className="text-sm font-semibold text-muted-foreground hover:text-foreground transition">Pharmacies</Link>
              <Link href="/customer/prescriptions" className="text-sm font-semibold text-muted-foreground hover:text-foreground transition">Prescriptions</Link>
            </div>

            {/* Profile/Actions */}
            <div className="hidden md:flex items-center gap-4">
              <div className="w-10 h-10 rounded-full border-2 border-secondary relative overflow-hidden flex items-center justify-center text-secondary bg-secondary/10">
                <User className="w-5 h-5" />
              </div>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={handleLogout}
                className="text-muted-foreground hover:text-destructive flex items-center gap-2 font-bold"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </Button>
            </div>

            <Button variant="ghost" size="icon" className="md:hidden">
              <Menu className="w-6 h-6" />
            </Button>
          </div>
        </div>
      </nav>

      <main>
        {children}
      </main>
    </div>
  );
}
