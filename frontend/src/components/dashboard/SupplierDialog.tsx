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
import { useAddSupplier, useEditSupplier, type Supplier } from "@/hooks/useSuppliers";
import { toast } from "sonner";
import { useEffect } from "react";

interface SupplierDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  supplier?: Supplier | null;
}

export function SupplierDialog({ open, onOpenChange, supplier }: SupplierDialogProps) {
  const addSupplier = useAddSupplier();
  const editSupplier = useEditSupplier();

  const { register, handleSubmit, reset } = useForm({
    defaultValues: {
      name: "",
      contact: "",
      address: "",
    }
  });

  useEffect(() => {
    if (supplier) {
      reset({
        name: supplier.Name,
        contact: supplier.Contact,
        address: supplier.Address,
      });
    } else {
      reset({
        name: "",
        contact: "",
        address: "",
      });
    }
  }, [supplier, reset, open]);

  const onSubmit = async (data: any) => {
    const formData = new FormData();
    formData.append("name", data.name);
    formData.append("contact", data.contact);
    formData.append("address", data.address);

    try {
      if (supplier) {
        await editSupplier.mutateAsync({ id: supplier.Supplier_ID, formData });
        toast.success("Supplier updated successfully");
      } else {
        await addSupplier.mutateAsync(formData);
        toast.success("Supplier added successfully");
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
            {supplier ? "Edit Supplier" : "Add New Supplier"}
          </DialogTitle>
          <DialogDescription>
            {supplier ? "Update contact details for this supplier." : "Add a new medicine supplier to your network."}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="name" className="text-xs font-bold uppercase text-muted-foreground">Supplier Name</Label>
            <Input id="name" {...register("name")} className="rounded-xl bg-muted/30 border-none h-11" required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="contact" className="text-xs font-bold uppercase text-muted-foreground">Contact Number</Label>
            <Input id="contact" {...register("contact")} className="rounded-xl bg-muted/30 border-none h-11" placeholder="+1..." required />
          </div>
          <div className="space-y-2">
            <Label htmlFor="address" className="text-xs font-bold uppercase text-muted-foreground">Business Address</Label>
            <Input id="address" {...register("address")} className="rounded-xl bg-muted/30 border-none h-11" required />
          </div>
          <DialogFooter className="pt-4">
            <Button 
                type="submit" 
                className="w-full h-12 rounded-xl font-bold bg-primary hover:bg-primary-container"
                disabled={addSupplier.isPending || editSupplier.isPending}
            >
              {addSupplier.isPending || editSupplier.isPending ? "Processing..." : (supplier ? "Update Supplier" : "Register Supplier")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
