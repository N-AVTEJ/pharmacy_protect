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
import { useAddCustomer, useEditCustomer, type Customer } from "@/hooks/useCustomers";
import { toast } from "sonner";
import { useEffect } from "react";

interface CustomerDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  customer?: Customer | null;
}

export function CustomerDialog({ open, onOpenChange, customer }: CustomerDialogProps) {
  const addCustomer = useAddCustomer();
  const editCustomer = useEditCustomer();

  const { register, handleSubmit, reset } = useForm({
    defaultValues: {
      name: "",
      phone: "",
      email: "",
      address: "",
    }
  });

  useEffect(() => {
    if (customer) {
      reset({
        name: customer.Name,
        phone: customer.Phone,
        email: customer.Email || "",
        address: customer.Address,
      });
    } else {
      reset({
        name: "",
        phone: "",
        email: "",
        address: "",
      });
    }
  }, [customer, reset, open]);

  const onSubmit = async (data: any) => {
    const formData = new FormData();
    formData.append("name", data.name);
    formData.append("phone", data.phone);
    formData.append("email", data.email);
    formData.append("address", data.address);

    try {
      if (customer) {
        await editCustomer.mutateAsync({ id: customer.Customer_ID, formData });
        toast.success("Customer record updated");
      } else {
        await addCustomer.mutateAsync(formData);
        toast.success("Customer registered successfully");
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
            {customer ? "Edit Profile" : "Register Customer"}
          </DialogTitle>
          <DialogDescription>
            {customer ? "Update patient personal information and contact details." : "Create a new medical profile for a patient."}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="cust_name" className="text-xs font-bold uppercase text-muted-foreground">Full Name</Label>
            <Input id="cust_name" {...register("name")} className="rounded-xl bg-muted/30 border-none h-11" required />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="cust_phone" className="text-xs font-bold uppercase text-muted-foreground">Phone Number</Label>
              <Input id="cust_phone" {...register("phone")} className="rounded-xl bg-muted/30 border-none h-11" placeholder="Mobile..." required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="cust_email" className="text-xs font-bold uppercase text-muted-foreground">Email (Optional)</Label>
              <Input id="cust_email" type="email" {...register("email")} className="rounded-xl bg-muted/30 border-none h-11" placeholder="john@example.com" />
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="cust_address" className="text-xs font-bold uppercase text-muted-foreground">Residential Address</Label>
            <Input id="cust_address" {...register("address")} className="rounded-xl bg-muted/30 border-none h-11" required />
          </div>
          <DialogFooter className="pt-4">
            <Button 
                type="submit" 
                className="w-full h-12 rounded-xl font-bold bg-secondary-foreground text-white hover:bg-black"
                disabled={addCustomer.isPending || editCustomer.isPending}
            >
              {addCustomer.isPending || editCustomer.isPending ? "Processing..." : (customer ? "Save Changes" : "Create Profile")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
