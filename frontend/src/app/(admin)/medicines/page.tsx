"use client";

import { useState } from "react";
import { useMedicines, useDeleteMedicine, type Medicine } from "@/hooks/useMedicines";
import { Search, Plus, Filter, MoreVertical, Edit2, Trash2, AlertCircle } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";
import { MedicineDialog } from "@/components/dashboard/MedicineDialog";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export default function MedicinesPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string | undefined>();
  
  // Dialog States
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingMedicine, setEditingMedicine] = useState<Medicine | null>(null);
  const [deletingMedicine, setDeletingMedicine] = useState<Medicine | null>(null);

  const { data, isLoading } = useMedicines(searchTerm, categoryFilter);
  const deleteMutation = useDeleteMedicine();

  const handleEdit = (medicine: Medicine) => {
    setEditingMedicine(medicine);
    setIsDialogOpen(true);
  };

  const handleAddNew = () => {
    setEditingMedicine(null);
    setIsDialogOpen(true);
  };

  const handleDelete = async () => {
    if (!deletingMedicine) return;
    try {
      await deleteMutation.mutateAsync(deletingMedicine.Med_ID);
      toast.success(`${deletingMedicine.Name} deleted successfully`);
      setDeletingMedicine(null);
    } catch (error) {
      toast.error("Failed to delete medicine");
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <header className="flex justify-between items-end">
        <div>
          <h1 className="text-4xl font-extrabold font-heading tracking-tighter">Inventory</h1>
          <p className="text-muted-foreground font-medium">Manage medication stock levels, pricing, and expiry tracking.</p>
        </div>
        <Button 
          onClick={handleAddNew}
          className="font-bold rounded-2xl shadow-lg shadow-primary/20 bg-primary hover:bg-primary-container h-12 px-6"
        >
          <Plus className="w-5 h-5 mr-2" /> Add Medicine
        </Button>
      </header>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-4 items-center bg-card p-4 rounded-2xl border border-border shadow-sm">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3 top-2.5 h-5 w-5 text-muted-foreground" />
          <Input 
            placeholder="Search and filter medications..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 h-10 bg-muted/30 border-none rounded-xl"
          />
        </div>
        
        <DropdownMenu>
          <DropdownMenuTrigger className="inline-flex items-center justify-center rounded-xl h-10 border border-border bg-background px-4 py-2 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50">
            <Filter className="w-3.5 h-3.5 mr-2" />
            {categoryFilter || "All Categories"}
          </DropdownMenuTrigger>
          <DropdownMenuContent className="rounded-xl">
            <DropdownMenuItem onClick={() => setCategoryFilter(undefined)} className="font-medium">All Categories</DropdownMenuItem>
            {data?.categories.map((cat) => (
              <DropdownMenuItem key={cat} onClick={() => setCategoryFilter(cat)} className="font-medium">
                {cat}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Main Table */}
      <div className="bg-card rounded-3xl border border-border overflow-hidden shadow-sm">
        <Table>
          <TableHeader className="bg-muted/30">
            <TableRow>
              <TableHead className="font-bold py-4">Medication Name</TableHead>
              <TableHead className="font-bold">Category</TableHead>
              <TableHead className="font-bold">Inventory</TableHead>
              <TableHead className="font-bold">Status Badge</TableHead>
              <TableHead className="text-right font-bold">Price</TableHead>
              <TableHead className="text-right font-bold"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              [...Array(5)].map((_, i) => (
                <TableRow key={i}>
                  <TableCell><Skeleton className="h-6 w-[150px]" /></TableCell>
                  <TableCell><Skeleton className="h-6 w-[100px]" /></TableCell>
                  <TableCell><Skeleton className="h-6 w-[80px]" /></TableCell>
                  <TableCell><Skeleton className="h-9 w-[100px] rounded-xl" /></TableCell>
                  <TableCell className="text-right"><Skeleton className="h-6 w-[50px] ml-auto" /></TableCell>
                  <TableCell className="text-right"><div className="w-8 h-8 bg-muted rounded animate-pulse ml-auto"></div></TableCell>
                </TableRow>
              ))
            ) : data?.medicines.map((med) => {
              
              let statusText = "Good Stock";
              let badgeVariant: "default" | "destructive" | "secondary" | "outline" = "default";
              
              if (med.Stock === 0) {
                statusText = "Sold Out";
                badgeVariant = "destructive";
              } else if (med.Stock < 10) {
                statusText = "Low Stock";
                badgeVariant = "destructive";
              } else if (med.Days_Until_Expiry <= 30 && med.Days_Until_Expiry >= 0) {
                statusText = "Expiring Soon";
                badgeVariant = "secondary";
              } else if (med.Days_Until_Expiry < 0) {
                statusText = "EXPIRED";
                badgeVariant = "destructive";
              }

              return (
                <TableRow key={med.Med_ID} className="group hover:bg-muted/30 transition-colors">
                  <TableCell className="py-4">
                    <div>
                      <p className="font-bold text-foreground">{med.Name}</p>
                      <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">{med.Supplier_Name}</p>
                    </div>
                  </TableCell>
                  <TableCell className="text-muted-foreground font-medium text-sm">{med.Category}</TableCell>
                  <TableCell>
                    <span className="font-extrabold font-heading text-lg">{med.Stock}</span> <span className="text-muted-foreground text-[10px] font-bold uppercase">units</span>
                  </TableCell>
                  <TableCell>
                    <Badge variant={badgeVariant} className="rounded-lg font-bold px-2 py-0.5 text-[10px] uppercase border-none">
                      {statusText}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right font-extrabold font-heading text-lg">
                    ${Number(med.Price).toFixed(2)}
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger className="flex h-8 w-8 items-center justify-center rounded-lg opacity-0 group-hover:opacity-100 transition-opacity hover:bg-muted font-bold">
                        <MoreVertical className="w-4 h-4" />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent className="rounded-xl" align="end">
                        <DropdownMenuItem onClick={() => handleEdit(med)} className="font-bold text-xs gap-2">
                          <Edit2 className="w-3.5 h-3.5" /> Edit Details
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => setDeletingMedicine(med)} className="font-bold text-xs gap-2 text-destructive focus:text-destructive">
                          <Trash2 className="w-3.5 h-3.5" /> Delete Entry
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
        {!isLoading && data?.medicines.length === 0 && (
          <div className="p-16 text-center text-muted-foreground flex flex-col items-center gap-4">
            <Search className="w-12 h-12 opacity-10" />
            <p className="font-medium text-lg tracking-tight">No medications match your current search criteria.</p>
          </div>
        )}
      </div>

      {/* Create/Edit Dialog */}
      <MedicineDialog 
        open={isDialogOpen} 
        onOpenChange={setIsDialogOpen} 
        medicine={editingMedicine} 
      />

      {/* Delete Confirmation */}
      <Dialog open={!!deletingMedicine} onOpenChange={() => setDeletingMedicine(null)}>
        <DialogContent className="sm:max-w-[400px] rounded-3xl border-border">
          <DialogHeader className="items-center text-center">
            <div className="w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center text-destructive mb-4">
              <AlertCircle className="w-8 h-8" />
            </div>
            <DialogTitle className="text-2xl font-extrabold font-heading">Delete Entry?</DialogTitle>
            <DialogDescription className="text-muted-foreground">
              Are you sure you want to remove <span className="font-bold text-foreground">{deletingMedicine?.Name}</span>? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="grid grid-cols-2 gap-4 pt-6">
            <Button variant="outline" className="rounded-xl font-bold border-border h-12" onClick={() => setDeletingMedicine(null)}>
              Cancel
            </Button>
            <Button variant="destructive" className="rounded-xl font-bold h-12" onClick={handleDelete} disabled={deleteMutation.isPending}>
              {deleteMutation.isPending ? "Removing..." : "Delete Permanently"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
