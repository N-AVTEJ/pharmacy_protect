"use client";

import { useBillingData, type Prescription } from "@/hooks/useBillingData";
import { type Medicine } from "@/hooks/useMedicines";
import { type Customer } from "@/hooks/useCustomers";
import { useState, useMemo } from "react";
import { 
  Search, 
  ShoppingCart, 
  Trash2, 
  Plus, 
  Minus, 
  CheckCircle2, 
  AlertCircle,
  ChevronRight,
  User,
  Pill,
  CreditCard
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { toast } from "sonner";
import { api } from "@/services/api";
import { Badge } from "@/components/ui/badge";

interface CartItem extends Medicine {
  quantity: number;
}

export default function BillingPage() {
  const { data, isLoading } = useBillingData();
  const [searchTerm, setSearchTerm] = useState("");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [selectedCustomer, setSelectedCustomer] = useState<string>("");
  const [selectedPrescription, setSelectedPrescription] = useState<string>("none");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Filter medicines for the picker
  const filteredMedicines = useMemo(() => {
    if (!data?.medicines) return [];
    return data.medicines.filter(m => 
      m.Name.toLowerCase().includes(searchTerm.toLowerCase()) && m.Stock > 0
    );
  }, [data?.medicines, searchTerm]);

  const addToCart = (medicine: Medicine) => {
    setCart(prev => {
      const existing = prev.find(item => item.Med_ID === medicine.Med_ID);
      if (existing) {
        if (existing.quantity >= medicine.Stock) {
          toast.error(`Only ${medicine.Stock} units available in stock.`);
          return prev;
        }
        return prev.map(item => 
          item.Med_ID === medicine.Med_ID 
            ? { ...item, quantity: item.quantity + 1 } 
            : item
        );
      }
      return [...prev, { ...medicine, quantity: 1 }];
    });
  };

  const removeFromCart = (id: number) => {
    setCart(prev => prev.filter(item => item.Med_ID !== id));
  };

  const updateQuantity = (id: number, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.Med_ID === id) {
        const newQty = item.quantity + delta;
        if (newQty < 1) return item;
        if (newQty > item.Stock) {
          toast.error("Exceeds available stock");
          return item;
        }
        return { ...item, quantity: newQty };
      }
      return item;
    }));
  };

  const total = cart.reduce((sum, item) => sum + (Number(item.Price) * item.quantity), 0);

  const handleCheckout = async () => {
    if (!selectedCustomer) {
      toast.error("Please select a customer");
      return;
    }
    if (cart.length === 0) {
      toast.error("Cart is empty");
      return;
    }

    setIsSubmitting(true);
    try {
      // Process each item in cart as a sale
      // Note: The backend ProcessBilling stored procedure handles 1 item at a time.
      // For a real POS, we iterate or provide a bulk endpoint.
      for (const item of cart) {
        const formData = new FormData();
        formData.append("med_id", item.Med_ID.toString());
        formData.append("customer_id", selectedCustomer);
        formData.append("qty", item.quantity.toString());
        if (selectedPrescription !== "none") {
          formData.append("pres_id", selectedPrescription);
        }

        await api.post("/sales/billing", formData, {
          headers: { "Content-Type": "multipart/form-data" }
        });
      }

      toast.success("Billing completed successfully!");
      setCart([]);
      setSelectedCustomer("");
      setSelectedPrescription("none");
    } catch (error: any) {
      toast.error(error.message || "Failed to process billing");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col gap-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <header>
        <h1 className="text-4xl font-extrabold font-heading tracking-tighter">Billing POS</h1>
        <p className="text-muted-foreground font-medium">Create invoices and process medicine sales.</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Product Selection */}
        <div className="lg:col-span-7 space-y-6">
          <Card className="rounded-3xl border-border shadow-sm overflow-hidden">
            <CardHeader className="bg-muted/30 pb-4">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-5 w-5 text-muted-foreground" />
                <Input 
                  placeholder="Search and add medicine to cart..." 
                  className="pl-10 h-11 rounded-xl bg-background border-none shadow-inner"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <ScrollArea className="h-[350px]">
                <div className="divide-y divide-border">
                  {filteredMedicines.map(medicine => (
                    <div 
                      key={medicine.Med_ID} 
                      className="p-4 flex items-center justify-between hover:bg-primary/5 transition-colors cursor-pointer group"
                      onClick={() => addToCart(medicine)}
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center text-muted-foreground group-hover:bg-primary/10 group-hover:text-primary transition-colors">
                          <Pill className="w-5 h-5" />
                        </div>
                        <div>
                          <p className="font-bold text-foreground">{medicine.Name}</p>
                          <p className="text-xs text-muted-foreground font-medium">{medicine.Category} • ${Number(medicine.Price).toFixed(2)}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <Badge variant="outline" className="rounded-lg font-bold">
                          {medicine.Stock} left
                        </Badge>
                        <Button size="sm" variant="ghost" className="rounded-lg font-bold text-primary group-hover:bg-primary group-hover:text-white">
                          <Plus className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            </CardContent>
          </Card>

          {/* Cart Section */}
          <Card className="rounded-3xl border-border shadow-sm overflow-hidden">
            <CardHeader className="border-b border-border py-4">
              <div className="flex items-center gap-2">
                <ShoppingCart className="w-5 h-5 text-primary" />
                <CardTitle className="text-lg">Checkout Cart</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="p-0 min-h-[200px]">
              {cart.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground opacity-50">
                  <ShoppingCart className="w-12 h-12 mb-4" />
                  <p className="font-medium">Directly click medicines above to add</p>
                </div>
              ) : (
                <div className="divide-y divide-border">
                  {cart.map(item => (
                    <div key={item.Med_ID} className="p-4 flex items-center justify-between">
                      <div className="flex-1">
                        <p className="font-bold text-sm">{item.Name}</p>
                        <p className="text-xs text-muted-foreground font-medium">Subtotal: ${(Number(item.Price) * item.quantity).toFixed(2)}</p>
                      </div>
                      <div className="flex items-center gap-6">
                        <div className="flex items-center gap-3 bg-muted/50 p-1 rounded-xl">
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-8 w-8 rounded-lg"
                            onClick={() => updateQuantity(item.Med_ID, -1)}
                          >
                            <Minus className="w-4 h-4" />
                          </Button>
                          <span className="font-bold text-sm w-4 text-center">{item.quantity}</span>
                          <Button 
                            variant="ghost" 
                            size="icon" 
                            className="h-8 w-8 rounded-lg"
                            onClick={() => updateQuantity(item.Med_ID, 1)}
                          >
                            <Plus className="w-4 h-4" />
                          </Button>
                        </div>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="text-destructive hover:bg-destructive/10 rounded-lg"
                          onClick={() => removeFromCart(item.Med_ID)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right: Checkout Sidebar */}
        <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-8">
          <Card className="rounded-3xl border-border shadow-md bg-white border-2">
            <CardHeader className="pb-4">
              <CardTitle className="text-xl font-heading font-extrabold flex items-center gap-2">
                <CreditCard className="w-6 h-6 text-primary" />
                Invoice Summary
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              
              {/* Customer Selection */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-muted-foreground uppercase flex items-center gap-1">
                  <User className="w-3 h-3" /> Select Patient
                </label>
                <Select value={selectedCustomer} onValueChange={(val) => setSelectedCustomer(val ?? "")}>
                  <SelectTrigger className="rounded-xl h-11 bg-muted/30 border-none font-medium text-sm">
                    <SelectValue placeholder="Search patient..." />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl">
                    {data?.customers.map(c => (
                      <SelectItem key={c.Customer_ID} value={c.Customer_ID.toString()} className="rounded-lg">
                        {c.Name} ({c.Phone})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Prescription (Optional) */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-muted-foreground uppercase">Linked Prescription (Optional)</label>
                <Select value={selectedPrescription} onValueChange={(val) => setSelectedPrescription(val ?? "none")}>
                  <SelectTrigger className="rounded-xl h-11 bg-muted/30 border-none font-medium text-sm">
                    <SelectValue placeholder="Select prescription..." />
                  </SelectTrigger>
                  <SelectContent className="rounded-xl">
                    <SelectItem value="none" className="rounded-lg">No Linked Prescription</SelectItem>
                    {data?.prescriptions.map(p => (
                      <SelectItem key={p.Pres_ID} value={p.Pres_ID} className="rounded-lg">
                         DR.{p.Doctor_Name} - {p.Date}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <Separator className="my-4" />

              {/* Totals */}
              <div className="space-y-3">
                <div className="flex justify-between items-center text-sm font-medium">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span>${total.toFixed(2)}</span>
                </div>
                <div className="flex justify-between items-center text-sm font-medium">
                  <span className="text-muted-foreground">Tax (0%)</span>
                  <span>$0.00</span>
                </div>
                <div className="flex justify-between items-center text-2xl font-extrabold font-heading text-foreground pt-2 border-t border-border">
                  <span>Total</span>
                  <span className="text-primary">${total.toFixed(2)}</span>
                </div>
              </div>

              {/* Action */}
              <Button 
                className="w-full h-14 rounded-2xl text-lg font-bold mt-4 shadow-xl shadow-primary/20 bg-primary hover:bg-primary-container group"
                disabled={isSubmitting || cart.length === 0}
                onClick={handleCheckout}
              >
                {isSubmitting ? (
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white"></div>
                ) : (
                  <span className="flex items-center gap-2">
                    Complete Transaction
                    <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                  </span>
                )}
              </Button>

              <div className="flex items-center justify-center gap-2 pt-4">
                <div className="flex items-center gap-1.5 text-[10px] font-bold text-muted-foreground uppercase opacity-50">
                  <CheckCircle2 className="w-3 h-3 text-green-500" />
                  SSL Secured
                </div>
                <div className="flex items-center gap-1.5 text-[10px] font-bold text-muted-foreground uppercase opacity-50">
                  <AlertCircle className="w-3 h-3 text-primary" />
                  Audit Logging Active
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
