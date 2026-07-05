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
import { useMedicines } from "@/hooks/useMedicines";
import { useAddPurchase } from "@/hooks/usePurchases";
import { toast } from "sonner";

interface PurchaseDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function PurchaseDialog({ open, onOpenChange }: PurchaseDialogProps) {
  const { data: suppliers } = useSuppliers();
  const { data: medicinesData } = useMedicines();
  const addPurchase = useAddPurchase();

  const { register, handleSubmit, reset, setValue, watch } = useForm({
    defaultValues: {
      supplier_id: "",
      med_id: "",
      qty: "",
      unit_price: "",
      date: new Date().toISOString().split('T')[0],
    }
  });

  const selectedSupplier = watch("supplier_id");
  const selectedMed = watch("med_id");

  const onSubmit = async (data: any) => {
    const formData = new FormData();
    formData.append("supplier_id", data.supplier_id);
    formData.append("med_id", data.med_id);
    formData.append("qty", data.qty);
    formData.append("unit_price", data.unit_price);
    formData.append("date", data.date);

    try {
      await addPurchase.mutateAsync(formData);
      toast.success("Purchase recorded successfully");
      reset();
      onOpenChange(false);
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Operation failed");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px] rounded-3xl border-border">
        <DialogHeader>
          <DialogTitle className="text-2xl font-extrabold font-heading tracking-tight">New Supply Order</DialogTitle>
          <DialogDescription>
            Record a new procurement from a supplier. This will automatically update your inventory levels.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 py-4">
          <div className="space-y-2">
            <Label className="text-xs font-bold uppercase text-muted-foreground">Select Supplier</Label>
            <Select 
              value={selectedSupplier || ""} 
              onValueChange={(val) => setValue("supplier_id", val as string)}
              required
            >
              <SelectTrigger className="rounded-xl bg-muted/30 border-none h-11">
                <SelectValue placeholder="Choose a supplier..." />
              </SelectTrigger>
              <SelectContent className="rounded-xl">
                {suppliers?.map(s => (
                  <SelectItem key={s.Supplier_ID} value={s.Supplier_ID.toString()}>{s.Name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label className="text-xs font-bold uppercase text-muted-foreground">Medicine Item</Label>
            <Select 
              value={selectedMed || ""} 
              onValueChange={(val) => setValue("med_id", val as string)}
              required
            >
              <SelectTrigger className="rounded-xl bg-muted/30 border-none h-11">
                <SelectValue placeholder="Select medication..." />
              </SelectTrigger>
              <SelectContent className="rounded-xl">
                {medicinesData?.medicines.map(m => (
                  <SelectItem key={m.Med_ID} value={m.Med_ID.toString()}>{m.Name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="pur_qty" className="text-xs font-bold uppercase text-muted-foreground">Quantity</Label>
              <Input id="pur_qty" type="number" {...register("qty")} className="rounded-xl bg-muted/30 border-none h-11" required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="pur_price" className="text-xs font-bold uppercase text-muted-foreground">Unit Price ($)</Label>
              <Input id="pur_price" type="number" step="0.01" {...register("unit_price")} className="rounded-xl bg-muted/30 border-none h-11" required />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="pur_date" className="text-xs font-bold uppercase text-muted-foreground">Order Date</Label>
            <Input id="pur_date" type="date" {...register("date")} className="rounded-xl bg-muted/30 border-none h-11 font-medium" required />
          </div>

          <DialogFooter className="pt-4">
            <Button 
                type="submit" 
                className="w-full h-12 rounded-xl font-bold bg-primary hover:bg-primary-container"
                disabled={addPurchase.isPending}
            >
              {addPurchase.isPending ? "Recording..." : "Finalize Procurement"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
