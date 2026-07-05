"use client";

import { useDashboardStats } from "@/hooks/useDashboard";
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  PieChart, 
  Pie, 
  Cell,
  LineChart,
  Line
} from "recharts";
import { 
  BarChart3, 
  TrendingUp, 
  PieChart as PieChartIcon, 
  Download,
  Filter,
  ArrowUpRight,
  ArrowDownRight,
  AlertCircle
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const COLORS = ['#00685f', '#008b7e', '#2ab0a2', '#6dd5cb', '#b2f0e8'];

export default function AnalyticsPage() {
  const { data, isLoading } = useDashboardStats();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  const { sales_by_category, daily_sales, top_medicines } = data || {};

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <header className="flex justify-between items-end">
        <div>
          <h1 className="text-4xl font-extrabold font-heading tracking-tighter">Business Intelligence</h1>
          <p className="text-muted-foreground font-medium">Deep insights into your pharmacy operations and sales trends.</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline" className="rounded-xl font-bold bg-white border-border">
            <Filter className="w-4 h-4 mr-2" /> Filter Range
          </Button>
          <Button className="rounded-xl font-bold shadow-lg shadow-primary/20">
            <Download className="w-4 h-4 mr-2" /> Export PDF
          </Button>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Sales Trend Chart */}
        <Card className="lg:col-span-8 rounded-3xl border-border shadow-sm bg-white overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between pb-8">
            <div className="space-y-1">
              <CardTitle className="text-xl font-bold font-heading">Weekly Sales Performance</CardTitle>
              <CardDescription>Daily revenue trends for the past 7 days</CardDescription>
            </div>
            <Badge variant="secondary" className="bg-primary/5 text-primary rounded-lg font-bold">
              <TrendingUp className="w-3 h-3 mr-1" /> +12.5%
            </Badge>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={daily_sales}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                  <XAxis 
                    dataKey="Date" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 12, fontWeight: 600, fill: '#888' }}
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 12, fontWeight: 600, fill: '#888' }}
                    tickFormatter={(value) => `$${value}`}
                  />
                  <Tooltip 
                    contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 10px 25px rgba(0,0,0,0.1)' }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="Daily_Sales" 
                    stroke="#00685f" 
                    strokeWidth={4} 
                    dot={{ r: 6, fill: '#00685f', strokeWidth: 0 }} 
                    activeDot={{ r: 8 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Category Breakdown */}
        <Card className="lg:col-span-4 rounded-3xl border-border shadow-sm bg-white">
          <CardHeader>
            <CardTitle className="text-xl font-bold font-heading">By Category</CardTitle>
            <CardDescription>Revenue share across medicine types</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-[250px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={sales_by_category}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="Revenue"
                    nameKey="Category"
                  >
                    {sales_by_category?.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-3 mt-4">
              {sales_by_category?.slice(0, 3).map((cat, i) => (
                <div key={cat.Category} className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[i] }} />
                    <span className="font-semibold text-muted-foreground">{cat.Category}</span>
                  </div>
                  <span className="font-extrabold font-heading">${Number(cat.Revenue).toLocaleString()}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Top Products Table */}
        <Card className="lg:col-span-12 rounded-3xl border-border shadow-sm bg-white overflow-hidden">
          <CardHeader className="flex flex-row items-center justify-between bg-muted/20">
            <div className="space-y-1">
              <CardTitle className="text-xl font-bold font-heading">Best Selling Meds (30d)</CardTitle>
              <CardDescription>High-performance inventory items</CardDescription>
            </div>
            <Button variant="ghost" className="text-primary font-bold">View Full Report</Button>
          </CardHeader>
          <CardContent className="pt-6">
            <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
              {top_medicines?.map((med, i) => (
                <div key={med.Name} className="p-4 rounded-2xl bg-muted/30 border border-transparent hover:border-primary/20 transition-all hover:bg-white group cursor-default">
                  <div className="flex items-start justify-between mb-4">
                    <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center text-primary shadow-sm">
                      <BarChart3 className="w-5 h-5" />
                    </div>
                    <span className="text-[10px] font-bold text-muted-foreground uppercase bg-muted/50 px-2 py-0.5 rounded">Rank #{i+1}</span>
                  </div>
                  <h4 className="font-bold text-sm mb-1 line-clamp-1">{med.Name}</h4>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-muted-foreground font-medium">{med.Total_Qty} units sold</span>
                    <span className="text-sm font-extrabold font-heading text-primary">${Number(med.Total_Revenue).toLocaleString()}</span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Low Stock & Expiry Reports */}
        <div className="lg:col-span-12 grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="rounded-3xl border-border shadow-sm bg-white">
            <CardHeader className="pb-4">
              <CardTitle className="text-lg font-bold font-heading flex items-center gap-2">
                <Filter className="w-5 h-5 text-orange-500" /> Low Stock Warning
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {data?.stats?.low_stock === 0 ? (
                <p className="text-sm text-muted-foreground">All stock levels are optimal.</p>
              ) : (
                <div className="bg-orange-50/50 p-4 rounded-xl border border-orange-100 flex items-center justify-between">
                  <span className="text-sm font-bold text-orange-700">{data?.stats?.low_stock} items are running low</span>
                  <Button variant="ghost" size="sm" className="text-orange-700 font-bold h-7">View</Button>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="rounded-3xl border-border shadow-sm bg-white">
            <CardHeader className="pb-4">
              <CardTitle className="text-lg font-bold font-heading flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-destructive" /> Expired Inventory
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {data?.stats?.expired === 0 ? (
                <p className="text-sm text-muted-foreground">No expired medicines in current inventory.</p>
              ) : (
                <div className="bg-destructive/10 p-4 rounded-xl border border-destructive/20 flex items-center justify-between">
                  <span className="text-sm font-bold text-destructive">{data?.stats?.expired} expired items detected</span>
                  <Button variant="ghost" size="sm" className="text-destructive font-bold h-7">Action</Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>


      </div>
    </div>
  );
}
