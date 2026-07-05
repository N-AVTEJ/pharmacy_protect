"use client";

import { useSuppliers, useDeleteSupplier, type Supplier } from "@/hooks/useSuppliers";
import { useState } from "react";
import { Search, Plus, MapPin, Phone, Building2, MoreVertical, Edit2, Trash2, AlertCircle } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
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
import { SupplierDialog } from "@/components/dashboard/SupplierDialog";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export default function SuppliersPage() {
  const { data: suppliers, isLoading } = useSuppliers();
  const [searchTerm, setSearchTerm] = useState("");
  
  // Dialog States
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState<Supplier | null>(null);
  const [deletingSupplier, setDeletingSupplier] = useState<Supplier | null>(null);

  const deleteMutation = useDeleteSupplier();

  const handleEdit = (supplier: Supplier) => {
    setEditingSupplier(supplier);
    setIsDialogOpen(true);
  };

  const handleAddNew = () => {
    setEditingSupplier(null);
    setIsDialogOpen(true);
  };

  const handleDelete = async () => {
    if (!deletingSupplier) return;
    try {
      await deleteMutation.mutateAsync(deletingSupplier.Supplier_ID);
      toast.success(`${deletingSupplier.Name} removed from suppliers`);
      setDeletingSupplier(null);
    } catch (error) {
      toast.error("Failed to delete supplier");
    }
  };

  const filteredSuppliers = suppliers?.filter((s) =>
    s.Name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.Contact.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <header className="flex justify-between items-end">
        <div>
          <h1 className="text-4xl font-extrabold font-heading tracking-tighter">Suppliers</h1>
          <p className="text-muted-foreground font-medium">Manage your pharmacy supply network and vendor records.</p>
        </div>
        <Button 
          onClick={handleAddNew}
          className="rounded-2xl font-bold shadow-lg shadow-primary/20 bg-primary hover:bg-primary-container h-12 px-6"
        >
          <Plus className="w-5 h-5 mr-2" /> Add New Supplier
        </Button>
      </header>

      {/* Search & Utility Bar */}
      <div className="bg-card p-4 rounded-2xl border border-border shadow-sm flex flex-col md:flex-row gap-4 items-center">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3 top-2.5 h-5 w-5 text-muted-foreground" />
          <Input
            placeholder="Search suppliers by name or contact..."
            className="pl-10 h-10 rounded-xl bg-muted/30 border-none focus-visible:ring-1 focus-visible:ring-primary"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* Suppliers Table */}
      <div className="bg-card rounded-3xl border border-border overflow-hidden shadow-sm">
        <Table>
          <TableHeader className="bg-muted/30">
            <TableRow className="hover:bg-transparent">
              <TableHead className="w-[300px] font-bold py-4">Supplier Name</TableHead>
              <TableHead className="font-bold">Contact Info</TableHead>
              <TableHead className="font-bold">Address</TableHead>
              <TableHead className="text-right font-bold"></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              [...Array(5)].map((_, i) => (
                <TableRow key={i}>
                  <TableCell><div className="h-6 w-3/4 bg-muted animate-pulse rounded"></div></TableCell>
                  <TableCell><div className="h-6 w-1/2 bg-muted animate-pulse rounded"></div></TableCell>
                  <TableCell><div className="h-6 w-full bg-muted animate-pulse rounded"></div></TableCell>
                  <TableCell><div className="h-6 w-10 bg-muted animate-pulse rounded ml-auto"></div></TableCell>
                </TableRow>
              ))
            ) : filteredSuppliers?.map((supplier) => (
              <TableRow key={supplier.Supplier_ID} className="group hover:bg-muted/30 transition-colors">
                <TableCell className="py-5">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center font-bold">
                      <Building2 className="w-5 h-5" />
                    </div>
                    <span className="font-bold text-foreground">{supplier.Name}</span>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2 text-muted-foreground font-medium text-sm">
                    <Phone className="w-3.5 h-3.5" />
                    {supplier.Contact}
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2 text-muted-foreground text-sm max-w-xs truncate">
                    <MapPin className="w-3.5 h-3.5" />
                    {supplier.Address}
                  </div>
                </TableCell>
                <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger className="flex h-8 w-8 items-center justify-center rounded-lg opacity-0 group-hover:opacity-100 transition-opacity hover:bg-muted font-bold ml-auto">
                        <MoreVertical className="w-4 h-4" />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent className="rounded-xl" align="end">
                        <DropdownMenuItem onClick={() => handleEdit(supplier)} className="font-bold text-xs gap-2">
                          <Edit2 className="w-3.5 h-3.5" /> Edit Details
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => setDeletingSupplier(supplier)} className="font-bold text-xs gap-2 text-destructive focus:text-destructive">
                          <Trash2 className="w-3.5 h-3.5" /> Remove Partner
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        {!isLoading && filteredSuppliers?.length === 0 && (
          <div className="p-16 text-center text-muted-foreground flex flex-col items-center gap-4">
            <Search className="w-12 h-12 opacity-10" />
            <p className="font-medium text-lg tracking-tight">No suppliers match your search criteria.</p>
          </div>
        )}
      </div>

      {/* Create/Edit Dialog */}
      <SupplierDialog 
        open={isDialogOpen} 
        onOpenChange={setIsDialogOpen} 
        supplier={editingSupplier} 
      />

      {/* Delete Confirmation */}
      <Dialog open={!!deletingSupplier} onOpenChange={() => setDeletingSupplier(null)}>
        <DialogContent className="sm:max-w-[400px] rounded-3xl border-border">
          <DialogHeader className="items-center text-center">
            <div className="w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center text-destructive mb-4">
              <AlertCircle className="w-8 h-8" />
            </div>
            <DialogTitle className="text-2xl font-extrabold font-heading">Remove Supplier?</DialogTitle>
            <DialogDescription className="text-muted-foreground">
              Are you sure you want to remove <span className="font-bold text-foreground">{deletingSupplier?.Name}</span>? This could affect linked purchase orders.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="grid grid-cols-2 gap-4 pt-6">
            <Button variant="outline" className="rounded-xl font-bold border-border h-12" onClick={() => setDeletingSupplier(null)}>
              Cancel
            </Button>
            <Button variant="destructive" className="rounded-xl font-bold h-12" onClick={handleDelete} disabled={deleteMutation.isPending}>
              {deleteMutation.isPending ? "Removing..." : "Remove Partner"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
