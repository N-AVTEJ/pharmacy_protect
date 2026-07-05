"use client";

import { useMedicines } from "@/hooks/useMedicines";
import { useState } from "react";
import { motion } from "framer-motion";
import { Search, MapPin, Sparkles, ShoppingBag, Clock, Heart } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MedicineDetailDialog } from "@/components/dashboard/MedicineDetailDialog";

export default function CustomerDashboard() {
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string | undefined>();
  const [selectedMedId, setSelectedMedId] = useState<number | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);
  
  const { data, isLoading } = useMedicines(searchTerm, categoryFilter);

  // Group into categories
  const categories = data?.categories || ["Pain Relief", "Antibiotics", "Antacid", "Diabetes", "Cardiac"];

  const handleViewDetails = (id: number) => {
    setSelectedMedId(id);
    setDetailOpen(true);
  };

  return (
    <div className="w-full">
      {/* Hero Section */}
      <section className="bg-secondary/10 py-20 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="max-w-3xl">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <Badge variant="secondary" className="mb-6 font-black text-[10px] py-1.5 px-3 uppercase tracking-widest bg-white/80 backdrop-blur-md shadow-sm">
                <Sparkles className="w-3 h-3 mr-1.5 text-primary" />
                AI Symptom-Search Ready
              </Badge>
              <h1 className="text-6xl font-black font-heading text-foreground tracking-tighter leading-[0.95] mb-6">
                Your Health, <br />
                <span className="text-secondary-foreground italic">Simplified.</span>
              </h1>
              <p className="text-xl text-muted-foreground font-medium max-w-xl leading-relaxed mb-10">
                Search by medicine name or <span className="text-foreground font-bold underline decoration-secondary/50">symptoms like "fever"</span> to find the best remedies instantly.
              </p>
            </motion.div>

            <div className="flex flex-col sm:flex-row gap-4">
              <div className="relative flex-1 group">
                <Search className="absolute left-5 top-1/2 -translate-y-1/2 h-6 w-6 text-muted-foreground group-focus-within:text-primary transition-colors" />
                <Input 
                  placeholder="What are you feeling? (e.g. fever, headache)" 
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-14 h-16 rounded-[2rem] bg-white border-white shadow-2xl shadow-black/5 text-lg font-medium ring-offset-background focus-visible:ring-2 focus-visible:ring-primary/20"
                />
              </div>
              <Button className="h-16 px-10 rounded-[2rem] bg-secondary-foreground text-white hover:bg-secondary-foreground/90 font-black text-lg shadow-2xl shadow-secondary-foreground/20 transition-all active:scale-95">
                Search
              </Button>
            </div>
            
            <div className="mt-6 flex flex-wrap gap-4 items-center">
              <span className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Popular:</span>
              {["Fever", "Pain", "Cough", "Cold"].map((s) => (
                <button 
                  key={s}
                  onClick={() => setSearchTerm(s)}
                  className="text-xs font-black text-secondary-foreground/60 hover:text-secondary-foreground transition-colors"
                >
                  #{s}
                </button>
              ))}
            </div>
          </div>
        </div>
        
        {/* Abstract shapes for premium feel */}
        <div className="absolute right-[-10%] top-[-10%] w-[40%] h-[120%] bg-gradient-to-br from-primary/10 via-secondary/5 to-transparent rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute left-[50%] bottom-[-20%] w-[30%] h-[60%] bg-secondary/5 rounded-full blur-[80px] pointer-events-none" />
      </section>

      {/* Main Content */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-8">
          <div>
            <h2 className="text-4xl font-black font-heading tracking-tight mb-2">Explore Medicines</h2>
            <p className="text-muted-foreground font-medium">Browse verified medications from local pharmacy partners.</p>
          </div>
          
          <div className="flex gap-3 overflow-x-auto no-scrollbar pb-2">
            <Button 
              variant={categoryFilter === undefined ? "default" : "outline"}
              className="rounded-2xl font-bold px-6 h-11 border-border transition-all"
              onClick={() => setCategoryFilter(undefined)}
            >
              All
            </Button>
            {categories.map((cat) => (
              <Button 
                key={cat}
                variant={categoryFilter === cat ? "default" : "outline"}
                className="rounded-2xl font-bold px-6 h-11 border-border transition-all whitespace-nowrap"
                onClick={() => setCategoryFilter(cat)}
              >
                {cat}
              </Button>
            ))}
          </div>
        </div>

        {/* Medicines Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {isLoading ? (
            [...Array(8)].map((_, i) => (
              <div key={i} className="h-[400px] bg-card rounded-[2.5rem] border border-border animate-pulse p-6">
                <div className="w-full h-48 bg-muted rounded-[2rem] mb-6"></div>
                <div className="w-3/4 h-8 bg-muted rounded-lg mb-4"></div>
                <div className="w-1/2 h-6 bg-muted rounded-lg"></div>
              </div>
            ))
          ) : data?.medicines.map((med) => (
            <motion.div
              key={med.Med_ID}
              layoutId={`med-${med.Med_ID}`}
              whileHover={{ y: -10 }}
              onClick={() => handleViewDetails(med.Med_ID)}
              className="bg-card rounded-[2.5rem] p-6 border border-border/50 relative overflow-hidden group shadow-[0_8px_30px_rgb(0,0,0,0.02)] hover:shadow-[0_20px_50px_rgba(0,0,0,0.05)] transition-all duration-500 cursor-pointer"
            >
              {/* Product Visual */}
              <div className="h-52 w-full rounded-[2rem] bg-gradient-to-br from-secondary/5 to-primary/5 mb-6 flex items-center justify-center relative overflow-hidden group-hover:scale-[1.02] transition-transform duration-500">
                <PillPlaceholder category={med.Category} />
                
                <button className="absolute top-4 right-4 p-2.5 rounded-full bg-white/80 backdrop-blur-md opacity-0 group-hover:opacity-100 transition-all hover:scale-110 active:scale-95 shadow-sm">
                  <Heart className="w-4 h-4 text-muted-foreground hover:text-destructive" />
                </button>

                {med.Days_Until_Expiry <= 30 && (
                  <div className="absolute bottom-4 left-4 px-3 py-1 bg-destructive/90 text-white text-[9px] font-black uppercase rounded-lg backdrop-blur-sm">
                    Expiring Soon
                  </div>
                )}
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <Badge variant="outline" className="text-[10px] font-black uppercase py-0.5 px-2 bg-secondary/5 border-secondary/20 text-secondary-foreground">
                    {med.Category}
                  </Badge>
                  <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">{med.Stock} left</span>
                </div>
                <h3 className="font-black font-heading text-2xl text-foreground line-clamp-1 group-hover:text-primary transition-colors">{med.Name}</h3>
                <p className="text-sm text-muted-foreground font-bold flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-secondary-foreground" /> {med.Supplier_Name}
                </p>
              </div>

              <div className="mt-8 flex items-center justify-between">
                <span className="text-3xl font-black font-heading text-foreground">${Number(med.Price).toFixed(2)}</span>
                <Button 
                  size="icon" 
                  className="rounded-2xl w-12 h-12 bg-primary text-white shadow-lg shadow-primary/20 group-hover:scale-110 transition-all"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleViewDetails(med.Med_ID);
                  }}
                >
                  <ShoppingBag className="w-5 h-5" />
                </Button>
              </div>
            </motion.div>
          ))}
        </div>
        
        {!isLoading && data?.medicines.length === 0 && (
          <div className="py-32 text-center bg-secondary/5 rounded-[3rem] border-2 border-dashed border-border/50">
            <div className="w-20 h-20 bg-muted rounded-full flex items-center justify-center mx-auto mb-6">
              <Search className="w-10 h-10 text-muted-foreground" />
            </div>
            <h3 className="text-3xl font-black font-heading mb-3">No results found</h3>
            <p className="text-muted-foreground font-medium max-w-sm mx-auto">We couldn't find any medications matching your search. Try searching for symptoms like "fever" or "pain".</p>
          </div>
        )}
      </section>

      <MedicineDetailDialog 
        medId={selectedMedId} 
        open={detailOpen} 
        onOpenChange={setDetailOpen} 
      />
    </div>
  );
}

// Simple pill placeholder illustration based on category
function PillPlaceholder({ category }: { category: string }) {
  return (
    <div className="w-24 h-24 rounded-full bg-white/50 backdrop-blur-sm flex items-center justify-center shadow-xl shadow-black/5 border border-white">
      <div className="w-16 h-8 bg-gradient-to-r from-primary to-secondary rounded-full rotate-45 opacity-60 shadow-inner" />
      <Sparkles className="absolute w-12 h-12 text-primary/20 animate-pulse" />
    </div>
  );
}
