"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface KPICardProps {
  title: string;
  value: string | number;
  trend?: {
    value: number | string;
    isPositive: boolean;
  };
  icon: React.ReactNode;
  variant?: "default" | "primary";
}

export function KPICard({ title, value, trend, icon, variant = "default" }: KPICardProps) {
  const isPrimary = variant === "primary";

  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      className={cn(
        "p-6 rounded-2xl relative overflow-hidden group shadow-md transition-shadow",
        isPrimary 
          ? "bg-gradient-to-br from-primary to-primary-container text-primary-foreground shadow-primary/20" 
          : "bg-card text-card-foreground border border-border"
      )}
    >
      <div className="flex justify-between items-start mb-4 relative z-10">
        <div className={cn(
          "w-12 h-12 rounded-xl flex items-center justify-center",
          isPrimary ? "bg-white/20 text-white" : "bg-primary/10 text-primary"
        )}>
          {icon}
        </div>
        
        {trend && (
          <span className={cn(
            "text-xs font-bold px-2 py-1 rounded-full flex items-center gap-1",
            isPrimary ? "bg-white/20 text-white" : "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400"
          )}>
            {trend.value}
            {trend.isPositive ? "↑" : "↓"}
          </span>
        )}
      </div>

      <div className="space-y-1 relative z-10">
        <p className={cn(
          "font-sans font-semibold tracking-wider text-xs uppercase",
          isPrimary ? "text-primary-foreground/80" : "text-muted-foreground"
        )}>
          {title}
        </p>
        <h3 className="text-3xl font-heading font-extrabold">
          {value}
        </h3>
      </div>

      {/* Decorative Icon inside card bg */}
      <div className="absolute -right-4 -bottom-4 opacity-[0.03] group-hover:opacity-[0.08] transition-opacity mix-blend-overlay">
        <div className="scale-[4] pointer-events-none">
          {icon}
        </div>
      </div>
    </motion.div>
  );
}
