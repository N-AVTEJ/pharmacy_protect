"use client";

import { useForm } from "react-hook-form";
import { 
  Dialog, 
  DialogContent, 
  DialogDescription, 
  DialogHeader, 
  DialogTitle, 
  DialogFooter 
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useSuppliers } from "@/hooks/useSuppliers";
import { useAddMedicine, useEditMedicine, type Medicine } from "@/hooks/useMedicines";
import { toast } from "sonner";
import { useEffect } from "react";

interface MedicineDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  medicine?: Medicine | null;
}

export function MedicineDialog({ open, onOpenChange, medicine }: MedicineDialogProps) {
  const { data: suppliers } = useSuppliers();
  const addMedicine = useAddMedicine();
  const editMedicine = useEditMedicine();

  const { register, handleSubmit, reset, setValue, watch } = useForm({
    defaultValues: {
      name: "",
      category: "",
      price: "",
      stock: "",
      expiry_date: "",
      supplier_id: "",
    }
  });

  const selectedSupplier = watch("supplier_id");

  useEffect(() => {
    if (medicine) {
      reset({
        name: medicine.Name,
        category: medicine.Category,
        price: medicine.Price.toString(),
        stock: medicine.Stock.toString(),
        expiry_date: medicine.Expiry_Date.split(' ')[0], // handle YYYY-MM-DD
        supplier_id: "", // Note: We don't have the supplier ID directly in the list, 
                         // but we could match by name if needed. For now, empty.
      });
    } else {
      reset({
        name: "",
        category: "",
        price: "",
        stock: "",
        expiry_date: "",
        supplier_id: "",
      });
    }
  }, [medicine, reset, open]);

  const onSubmit = async (data: any) => {
    const formData = new FormData();
    formData.append("name", data.name);
    formData.append("category", data.category);
    formData.append("price", data.price);
    formData.append("stock", data.stock);
    formData.append("expiry", data.expiry_date);
    formData.append("supplier", data.supplier_id);
    
    // For editing, use the edit route fields
    if (medicine) {
      formData.set("expiry_date", data.expiry_date);
    }

    try {
      if (medicine) {
        await editMedicine.mutateAsync({ id: medicine.Med_ID, formData });
        toast.success("Medicine updated successfully");
      } else {
        await addMedicine.mutateAsync(formData);
        toast.success("Medicine added successfully");
      }
      onOpenChange(false);
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Operation failed");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px] rounded-3xl border-border">
        <DialogHeader>
          <DialogTitle className="text-2xl font-extrabold font-heading">
            {medicine ? "Edit Medicine" : "Add New Medicine"}
          </DialogTitle>
          <DialogDescription>
            {medicine ? "Update medication details and inventory levels." : "Register a new medication in the inventory system."}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="name" className="text-xs font-bold uppercase text-muted-foreground">Medicine Name</Label>
            <Input id="name" {...register("name")} className="rounded-xl bg-muted/30 border-none h-11" required />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="category" className="text-xs font-bold uppercase text-muted-foreground">Category</Label>
              <Input id="category" {...register("category")} className="rounded-xl bg-muted/30 border-none h-11" placeholder="e.g. Antibiotic" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="price" className="text-xs font-bold uppercase text-muted-foreground">Unit Price ($)</Label>
              <Input id="price" type="number" step="0.01" {...register("price")} className="rounded-xl bg-muted/30 border-none h-11" required />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="stock" className="text-xs font-bold uppercase text-muted-foreground">Initial Stock</Label>
              <Input id="stock" type="number" {...register("stock")} className="rounded-xl bg-muted/30 border-none h-11" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="expiry_date" className="text-xs font-bold uppercase text-muted-foreground">Expiry Date</Label>
              <Input id="expiry_date" type="date" {...register("expiry_date")} className="rounded-xl bg-muted/30 border-none h-11 font-medium" required />
            </div>
          </div>
          <div className="space-y-2">
            <Label className="text-xs font-bold uppercase text-muted-foreground">Primary Supplier</Label>
            <Select 
              value={selectedSupplier || ""} 
              onValueChange={(val) => setValue("supplier_id", val as string)}
              required
            >
              <SelectTrigger className="rounded-xl bg-muted/30 border-none h-11 text-sm">
                <SelectValue placeholder="Select a supplier..." />
              </SelectTrigger>
              <SelectContent className="rounded-xl">
                {suppliers?.map(s => (
                  <SelectItem key={s.Supplier_ID} value={s.Supplier_ID.toString()}>{s.Name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <DialogFooter className="pt-4">
            <Button 
                type="submit" 
                className="w-full h-12 rounded-xl font-bold bg-primary hover:bg-primary-container"
                disabled={addMedicine.isPending || editMedicine.isPending}
            >
              {addMedicine.isPending || editMedicine.isPending ? "Processing..." : (medicine ? "Update Record" : "Register Medicine")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
