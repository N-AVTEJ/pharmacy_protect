"use client";

import { useCustomerPrescriptions } from "@/hooks/useCustomerPrescriptions";
import { 
  ClipboardList, 
  Calendar, 
  Stethoscope, 
  ChevronRight,
  FileText,
  Clock,
  Download
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export default function CustomerPrescriptionsPage() {
  const { data: prescriptions, isLoading } = useCustomerPrescriptions();

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-2">
          <Badge variant="outline" className="rounded-lg font-bold border-secondary text-secondary-foreground">
            Medical Records
          </Badge>
          <h1 className="text-4xl font-extrabold font-heading text-foreground tracking-tight">
            Active <span className="text-secondary-foreground">Prescriptions</span>
          </h1>
          <p className="text-muted-foreground font-medium">
            View and download your digital prescriptions from verified doctors.
          </p>
        </div>
        <Button variant="outline" className="rounded-xl font-bold border-border h-12">
          <Download className="w-4 h-4 mr-2" /> Download All
        </Button>
      </header>

      <div className="grid grid-cols-1 gap-6">
        {isLoading ? (
          [...Array(3)].map((_, i) => (
            <Card key={i} className="rounded-3xl border-border">
              <CardContent className="p-8">
                <Skeleton className="h-8 w-1/3 mb-4" />
                <Skeleton className="h-4 w-1/4 mb-2" />
                <Skeleton className="h-4 w-2/3" />
              </CardContent>
            </Card>
          ))
        ) : prescriptions?.length === 0 ? (
          <div className="text-center py-20 bg-muted/20 rounded-3xl border-2 border-dashed border-border">
            <ClipboardList className="w-16 h-16 text-muted/30 mx-auto mb-4" />
            <h3 className="text-xl font-bold font-heading">No prescriptions found</h3>
            <p className="text-muted-foreground">Contact your pharmacist if your record is missing.</p>
          </div>
        ) : prescriptions?.map((pres) => (
          <Card key={pres.Pres_ID} className="rounded-3xl border-border overflow-hidden group hover:shadow-lg transition-all bg-white">
            <div className="flex flex-col md:flex-row">
              <div className="p-8 flex-1 space-y-6">
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <h3 className="text-2xl font-extrabold font-heading text-foreground">DR. {pres.Doctor_Name}</h3>
                    <p className="text-sm font-bold text-secondary-foreground flex items-center gap-1.5 uppercase tracking-wider">
                      <Stethoscope className="w-4 h-4" /> Verified Practitioner
                    </p>
                  </div>
                  <Badge className="rounded-lg font-bold bg-green-100 text-green-700 hover:bg-green-100 border-none">
                    Valid
                  </Badge>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="flex items-center gap-2 text-muted-foreground text-sm font-medium">
                    <Calendar className="w-4 h-4" />
                    Issued: {pres.Date}
                  </div>
                  <div className="flex items-center gap-2 text-muted-foreground text-sm font-medium">
                    <Clock className="w-4 h-4" />
                    Expires: 12 Months
                  </div>
                </div>

                <div className="pt-4 flex items-center gap-4">
                  <Button className="rounded-xl font-bold bg-secondary-foreground text-white group/btn">
                    View Details
                    <ChevronRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform ml-1" />
                  </Button>
                  <Button variant="ghost" className="rounded-xl font-bold text-muted-foreground">
                    <FileText className="w-4 h-4 mr-2" /> PDF
                  </Button>
                </div>
              </div>

              <div className="bg-muted/30 md:w-64 p-8 flex flex-col justify-center border-t md:border-t-0 md:border-l border-border">
                <div className="text-center space-y-2">
                  <p className="text-[10px] font-bold text-muted-foreground uppercase">Reference ID</p>
                  <p className="font-mono text-sm font-bold text-foreground">#{pres.Pres_ID}</p>
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
