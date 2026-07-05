"use client";

import { useQuery } from "@tanstack/react-query";
import { api } from "@/services/api";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { MapPin, Phone, ShoppingBag, Activity, Info, Store } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";

interface Availability {
  Store_Name: string;
  Address: string;
  Contact: string;
  Stock: number;
  Price: number;
  Med_ID: number;
}

interface MedicineDetail {
  Med_ID: number;
  Name: string;
  Price: number;
  Stock: number;
  Category: string;
  Description: string;
  Symptoms: string;
  Supplier_Name: string;
  Supplier_Address: string;
  Supplier_Contact: string;
  availability: Availability[];
}

interface MedicineDetailDialogProps {
  medId: number | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function MedicineDetailDialog({ medId, open, onOpenChange }: MedicineDetailDialogProps) {
  const { data: medicine, isLoading } = useQuery<MedicineDetail>({
    queryKey: ["medicine-detail", medId],
    queryFn: async () => {
      if (!medId) return null;
      const { data } = await api.get(`/api/medicine/${medId}`);
      return data;
    },
    enabled: !!medId && open,
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-hidden flex flex-col p-0 gap-0 border-none shadow-2xl rounded-3xl">
        <DialogHeader className="p-8 bg-gradient-to-br from-primary/10 via-secondary/5 to-transparent relative">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
            <div className="space-y-2">
              <Badge variant="secondary" className="font-bold px-3 py-1 bg-white/50 backdrop-blur-sm border-white">
                {medicine?.Category || "Loading..."}
              </Badge>
              <DialogTitle className="text-4xl font-extrabold font-heading tracking-tight text-foreground">
                {isLoading ? <Skeleton className="h-10 w-64" /> : medicine?.Name}
              </DialogTitle>
            </div>
            {!isLoading && (
              <div className="text-left md:text-right">
                <p className="text-3xl font-black font-heading text-primary">${Number(medicine?.Price).toFixed(2)}</p>
                <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest mt-1">Starting Price</p>
              </div>
            )}
          </div>
          
          {/* Decorative elements */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-primary/5 rounded-full blur-3xl -mr-32 -mt-32" />
        </DialogHeader>

        <ScrollArea className="flex-1 p-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="md:col-span-2 space-y-8">
              {/* Description Section */}
              <section className="space-y-3">
                <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                  <Info className="w-4 h-4 text-primary" /> About this medication
                </h3>
                {isLoading ? (
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-3/4" />
                  </div>
                ) : (
                  <p className="text-lg text-foreground leading-relaxed font-medium opacity-90">
                    {medicine?.Description || "No description available for this medicine."}
                  </p>
                )}
              </section>

              {/* Symptoms Section */}
              <section className="space-y-3">
                <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                  <Activity className="w-4 h-4 text-secondary-foreground" /> Recommended for
                </h3>
                <div className="flex flex-wrap gap-2">
                  {isLoading ? (
                    <Skeleton className="h-8 w-48" />
                  ) : medicine?.Symptoms ? (
                    medicine.Symptoms.split(",").map((s) => (
                      <Badge key={s} variant="outline" className="bg-secondary/5 border-secondary/20 text-secondary-foreground font-bold px-4 py-1.5 rounded-full">
                        {s.trim()}
                      </Badge>
                    ))
                  ) : (
                    <span className="text-muted-foreground italic">No symptom data available</span>
                  )}
                </div>
              </section>

              <Separator className="opacity-50" />

              {/* Availability Table */}
              <section className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                    <Store className="w-4 h-4 text-primary" /> Available in Pharmacies
                  </h3>
                  <Badge className="bg-primary/10 text-primary border-none font-bold">
                    {medicine?.availability?.length || 0} Locations Found
                  </Badge>
                </div>
                
                <div className="space-y-3">
                  {isLoading ? (
                    [1, 2].map((i) => <Skeleton key={i} className="h-24 w-full rounded-2xl" />)
                  ) : medicine?.availability && medicine.availability.length > 0 ? (
                    medicine.availability.map((store, idx) => (
                      <div key={idx} className="group p-4 rounded-2xl border border-border bg-card hover:border-primary/50 hover:shadow-lg hover:shadow-primary/5 transition-all duration-300">
                        <div className="flex justify-between items-start">
                          <div className="space-y-1">
                            <h4 className="font-bold text-lg group-hover:text-primary transition-colors">{store.Store_Name}</h4>
                            <div className="flex items-center gap-4 text-xs font-semibold text-muted-foreground">
                              <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> {store.Address}</span>
                              <span className="flex items-center gap-1"><Phone className="w-3 h-3" /> {store.Contact}</span>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-xl font-black text-foreground">${Number(store.Price).toFixed(2)}</p>
                            <Badge variant={store.Stock > 20 ? "outline" : "destructive"} className="mt-1 text-[10px] font-black uppercase py-0 px-2 rounded-md">
                              {store.Stock > 0 ? `${store.Stock} In Stock` : "Out of Stock"}
                            </Badge>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="py-8 text-center bg-muted/30 rounded-3xl border-2 border-dashed border-border">
                      <p className="text-muted-foreground font-medium">Currently out of stock in all partner stores.</p>
                    </div>
                  )}
                </div>
              </section>
            </div>

            {/* Sidebar / Quick Actions */}
            <div className="space-y-6">
              <div className="bg-secondary/5 rounded-3xl p-6 space-y-4 border border-secondary/10">
                <h4 className="font-bold text-sm text-secondary-foreground uppercase tracking-widest">Store Pickup</h4>
                <p className="text-xs text-muted-foreground font-medium leading-relaxed">
                  Select a pharmacy above to view their exact location and contact information for pickup.
                </p>
                <Button className="w-full h-12 rounded-xl font-bold bg-secondary-foreground text-white hover:bg-secondary-foreground/90 shadow-lg shadow-secondary/20">
                  <ShoppingBag className="w-4 h-4 mr-2" /> Find Nearest Store
                </Button>
              </div>

              <div className="p-6 border border-border rounded-3xl space-y-4">
                <h4 className="font-bold text-sm text-foreground uppercase tracking-widest">Information</h4>
                <div className="space-y-3">
                  <div className="flex justify-between text-xs">
                    <span className="text-muted-foreground font-bold">Category</span>
                    <span className="font-black">{medicine?.Category}</span>
                  </div>
                  <Separator className="opacity-50" />
                  <div className="flex justify-between text-xs">
                    <span className="text-muted-foreground font-bold">Base Price</span>
                    <span className="font-black">${Number(medicine?.Price).toFixed(2)}</span>
                  </div>
                  <Separator className="opacity-50" />
                  <div className="flex justify-between text-xs">
                    <span className="text-muted-foreground font-bold">Med ID</span>
                    <span className="font-black">#{medicine?.Med_ID}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </ScrollArea>
        
        <div className="p-6 bg-muted/30 flex justify-end items-center gap-4 border-t border-border">
           <Button variant="ghost" className="rounded-xl font-bold px-8 h-12" onClick={() => onOpenChange(false)}>
            Close
           </Button>
           <Button className="rounded-xl font-bold px-8 h-12 bg-primary text-white shadow-lg shadow-primary/20">
            Order for Delivery
           </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
