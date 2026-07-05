"use client";

import { useSuppliers } from "@/hooks/useSuppliers";
import { useState } from "react";
import { 
  Building2, 
  MapPin, 
  Phone, 
  Search, 
  ChevronRight,
  Clock,
  ShieldCheck
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

export default function CustomerStoresPage() {
  const { data: stores, isLoading } = useSuppliers();
  const [searchTerm, setSearchTerm] = useState("");

  const filteredStores = stores?.filter(s => 
    s.Name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.Address.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <header className="space-y-4">
        <Badge variant="secondary" className="rounded-lg font-bold">
          Verified Partners
        </Badge>
        <h1 className="text-4xl font-extrabold font-heading text-foreground tracking-tight">
          Pharmacy Partner <span className="text-secondary-foreground">Network</span>
        </h1>
        <p className="text-muted-foreground text-lg max-w-2xl">
          Browse our network of trusted pharmacy stores. Find locations near you and check live medicine availability.
        </p>

        <div className="max-w-xl relative mt-8">
          <Search className="absolute left-4 top-3 h-5 w-5 text-muted-foreground" />
          <Input 
            placeholder="Search stores by name or location..." 
            className="pl-12 h-12 rounded-2xl bg-card border-border shadow-sm"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {isLoading ? (
          [...Array(6)].map((_, i) => (
            <div key={i} className="h-64 rounded-3xl bg-muted animate-pulse border border-border"></div>
          ))
        ) : filteredStores?.map((store) => (
          <Card key={store.Supplier_ID} className="rounded-3xl border-border overflow-hidden hover:shadow-xl transition-all hover:-translate-y-2 group bg-white">
            <div className="h-32 bg-secondary/10 flex items-center justify-center group-hover:bg-secondary/20 transition-colors">
              <Building2 className="w-12 h-12 text-secondary-foreground opacity-40" />
            </div>
            <CardContent className="p-6 space-y-4">
              <div>
                <div className="flex items-center justify-between mb-1">
                  <h3 className="text-xl font-bold font-heading text-foreground">{store.Name}</h3>
                  <div className="p-1 rounded-full bg-green-100 text-green-600">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground text-sm">
                  <MapPin className="w-4 h-4 shrink-0" />
                  <span className="line-clamp-1">{store.Address}</span>
                </div>
              </div>

              <div className="flex items-center gap-4 text-xs font-bold text-muted-foreground">
                <div className="flex items-center gap-1">
                  <Phone className="w-3 h-3" /> {store.Contact}
                </div>
                <div className="flex items-center gap-1">
                  <Clock className="w-3 h-3" /> Open Now
                </div>
              </div>

              <Button className="w-full rounded-xl font-bold bg-secondary-foreground text-white flex items-center justify-center gap-2 group/btn">
                View Inventory
                <ChevronRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      {!isLoading && filteredStores?.length === 0 && (
        <div className="text-center py-20">
          <Building2 className="w-16 h-16 text-muted/30 mx-auto mb-4" />
          <h3 className="text-xl font-bold font-heading">No pharmacy partners found</h3>
          <p className="text-muted-foreground">Try broadening your search criteria.</p>
        </div>
      )}
    </div>
  );
}
