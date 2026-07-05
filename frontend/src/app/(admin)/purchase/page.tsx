"use client";

import { usePurchases } from "@/hooks/usePurchases";
import { useState } from "react";
import { 
  Search, 
  Plus, 
  TrendingUp, 
  Calendar, 
  Truck,
  Package,
  ArrowUpRight
} from "lucide-react";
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
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

import { PurchaseDialog } from "@/components/dashboard/PurchaseDialog";

export default function PurchasePage() {
  const { data: purchases, isLoading } = usePurchases();
  const [searchTerm, setSearchTerm] = useState("");
  const [isPurchaseDialogOpen, setIsPurchaseDialogOpen] = useState(false);

  const filteredPurchases = purchases?.filter(p => 
    p.Medicine_Name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.Supplier_Name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalProcurement = purchases?.reduce((sum, p) => sum + (p.Unit_Price * p.Qty), 0) || 0;

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <header className="flex justify-between items-end">
        <div>
          <h1 className="text-4xl font-extrabold font-heading tracking-tighter">Procurement</h1>
          <p className="text-muted-foreground font-medium">Track supplier orders and inventory restocking.</p>
        </div>
        <Button 
          onClick={() => setIsPurchaseDialogOpen(true)}
          className="rounded-2xl font-bold shadow-lg shadow-primary/20 bg-primary h-12 px-6"
        >
          <Truck className="w-5 h-5 mr-2" /> New Supply Order
        </Button>
      </header>
      
      <PurchaseDialog open={isPurchaseDialogOpen} onOpenChange={setIsPurchaseDialogOpen} />

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="rounded-3xl border-border bg-primary/5 border-none">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-bold text-primary flex items-center gap-2">
              <TrendingUp className="w-4 h-4" /> Total Procurement Value
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-extrabold font-heading text-primary">${totalProcurement.toLocaleString()}</p>
          </CardContent>
        </Card>
      </div>

      {/* Utility Bar */}
      <div className="bg-card p-4 rounded-2xl border border-border shadow-sm flex flex-col md:flex-row gap-4 items-center">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3 top-2.5 h-5 w-5 text-muted-foreground" />
          <Input
            placeholder="Search by medicine or supplier..."
            className="pl-10 h-10 rounded-xl bg-muted/30 border-none focus-visible:ring-1 focus-visible:ring-primary"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* Purchases Table */}
      <div className="bg-card rounded-3xl border border-border overflow-hidden shadow-sm">
        <Table>
          <TableHeader className="bg-muted/30">
            <TableRow>
              <TableHead className="font-bold py-4">Medicine Item</TableHead>
              <TableHead className="font-bold">Supplier</TableHead>
              <TableHead className="font-bold">Quantity</TableHead>
              <TableHead className="font-bold">Unit Price</TableHead>
              <TableHead className="font-bold">Total Cost</TableHead>
              <TableHead className="text-right font-bold">Date</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading ? (
              [...Array(5)].map((_, i) => (
                <TableRow key={i}>
                  <TableCell><div className="h-6 w-3/4 bg-muted animate-pulse rounded"></div></TableCell>
                  <TableCell><div className="h-6 w-1/2 bg-muted animate-pulse rounded"></div></TableCell>
                  <TableCell><div className="h-6 w-full bg-muted animate-pulse rounded"></div></TableCell>
                  <TableCell><div className="h-6 w-10 bg-muted animate-pulse rounded"></div></TableCell>
                  <TableCell><div className="h-6 w-10 bg-muted animate-pulse rounded"></div></TableCell>
                  <TableCell><div className="h-6 w-24 bg-muted animate-pulse rounded ml-auto"></div></TableCell>
                </TableRow>
              ))
            ) : filteredPurchases?.map((purchase) => (
              <TableRow key={purchase.Purchase_ID} className="group hover:bg-muted/30 transition-colors">
                <TableCell className="py-5">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center text-muted-foreground group-hover:bg-primary/10 group-hover:text-primary transition-colors">
                      <Package className="w-4 h-4" />
                    </div>
                    <span className="font-bold text-foreground">{purchase.Medicine_Name}</span>
                  </div>
                </TableCell>
                <TableCell className="text-muted-foreground font-medium">{purchase.Supplier_Name}</TableCell>
                <TableCell className="font-bold">{purchase.Qty}</TableCell>
                <TableCell className="text-muted-foreground">${Number(purchase.Unit_Price).toFixed(2)}</TableCell>
                <TableCell className="font-extrabold text-foreground">
                  ${(Number(purchase.Unit_Price) * purchase.Qty).toFixed(2)}
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-2 text-muted-foreground text-xs font-bold">
                    <Calendar className="w-3 h-3" />
                    {purchase.Date}
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>

        {!isLoading && filteredPurchases?.length === 0 && (
          <div className="p-12 text-center text-muted-foreground font-medium">
            No procurement records found.
          </div>
        )}
      </div>
    </div>
  );
}
