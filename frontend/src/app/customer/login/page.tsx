"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import { Phone, Lock, HeartPulse, User, Mail, MapPin } from "lucide-react";
import { api } from "@/services/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function CustomerAuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    const formData = new FormData(e.currentTarget);
    const endpoint = isLogin ? "/customer/login" : "/customer/register";

    try {
      const { data } = await api.post(endpoint, formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });

      if (data.status === "success" || data.redirect || data.status === "redirect") {
        if (!isLogin && data.status === "success") {
          setIsLogin(true); // Switch to login after register
          setError(""); // Clear error
        } else {
          // Success login redirect
          router.push("/customer/dashboard");
        }
      } else if (data.status === "unauthorized" || data.error) {
        setError(data.message || data.error || "Authentication failed");
      } else {
        router.push("/customer/dashboard");
      }
    } catch (err: any) {
      setError(err.message || "Server connection failed. Try again later.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4 sm:p-8 selection:bg-secondary/20 selection:text-secondary-foreground">
      <div className="w-full max-w-5xl flex rounded-3xl overflow-hidden shadow-[0_20px_60px_rgba(0,0,0,0.05)] bg-card border border-border min-h-[600px]">
        
        {/* Form Section */}
        <div className="w-full lg:w-1/2 p-8 sm:p-12 flex flex-col justify-center relative">
          <div className="absolute top-8 left-8 flex items-center gap-2">
            <HeartPulse className="text-secondary-foreground w-6 h-6" />
            <span className="font-heading font-extrabold text-secondary-foreground">AetherHealth</span>
          </div>

          <div className="max-w-sm mx-auto w-full mt-8">
            <AnimatePresence mode="wait">
              <motion.div
                key={isLogin ? "login" : "register"}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.3 }}
              >
                <h2 className="text-3xl font-extrabold font-heading text-foreground">
                  {isLogin ? "Welcome Back" : "Create Account"}
                </h2>
                <p className="text-muted-foreground mt-2 font-sans mb-8">
                  {isLogin 
                    ? "Enter your phone number and password to access your prescriptions." 
                    : "Join AetherHealth for quick access to medicines."}
                </p>

                {error && (
                  <div className="p-4 mb-6 rounded-xl bg-destructive/10 text-destructive text-sm font-semibold border border-destructive/20">
                    {error}
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-5">
                  {!isLogin && (
                    <>
                      <div className="space-y-2">
                        <Label htmlFor="name">Full Name</Label>
                        <div className="relative">
                          <User className="absolute left-3 top-3.5 h-5 w-5 text-muted-foreground" />
                          <Input id="name" name="name" required className="pl-10 h-12 rounded-xl bg-muted/50 border-none" placeholder="John Doe" />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="email">Email</Label>
                        <div className="relative">
                          <Mail className="absolute left-3 top-3.5 h-5 w-5 text-muted-foreground" />
                          <Input id="email" name="email" type="email" className="pl-10 h-12 rounded-xl bg-muted/50 border-none" placeholder="john@example.com" />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="address">Address</Label>
                        <div className="relative">
                          <MapPin className="absolute left-3 top-3.5 h-5 w-5 text-muted-foreground" />
                          <Input id="address" name="address" required className="pl-10 h-12 rounded-xl bg-muted/50 border-none" placeholder="123 Health Ave" />
                        </div>
                      </div>
                    </>
                  )}

                  <div className="space-y-2">
                    <Label htmlFor="phone">Phone Number</Label>
                    <div className="relative">
                      <Phone className="absolute left-3 top-3.5 h-5 w-5 text-muted-foreground" />
                      <Input id="phone" name="phone" type="tel" required value={phone} onChange={(e) => setPhone(e.target.value)} className="pl-10 h-12 rounded-xl bg-muted/50 border-none" placeholder="+1 (555) 000-0000" />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="password">Password</Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-3.5 h-5 w-5 text-muted-foreground" />
                      <Input id="password" name="password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="pl-10 h-12 rounded-xl bg-muted/50 border-none" placeholder="••••••••" />
                    </div>
                  </div>

                  <Button 
                    type="submit" 
                    disabled={isLoading}
                    className="w-full h-12 rounded-xl font-bold bg-secondary-foreground text-white hover:bg-secondary-foreground/90 transition-all shadow-lg shadow-secondary-foreground/20"
                  >
                    {isLoading ? "Processing..." : (isLogin ? "Sign In" : "Register")}
                  </Button>
                  
                  {isLogin && (
                    <div className="flex justify-center pt-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="text-xs text-muted-foreground w-full rounded-lg"
                        onClick={() => { setPhone("9123456789"); setPassword("9123456789"); }}
                      >
                        Auto-fill Example Customer Data
                      </Button>
                    </div>
                  )}
                </form>

                <div className="mt-6 text-center text-sm text-muted-foreground">
                  {isLogin ? "Don't have an account? " : "Already have an account? "}
                  <button 
                    onClick={() => setIsLogin(!isLogin)}
                    className="font-bold text-secondary-foreground hover:underline transition-colors"
                  >
                    {isLogin ? "Sign up" : "Log in"}
                  </button>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Feature Banner Section - Hidden on Mobile */}
        <div className="hidden lg:flex w-1/2 bg-secondary p-12 flex-col justify-center relative overflow-hidden">
          <div className="relative z-10 space-y-8 max-w-md mx-auto">
            <div className="w-16 h-16 rounded-2xl bg-white shadow-xl flex items-center justify-center text-secondary-foreground">
              <HeartPulse className="w-8 h-8" />
            </div>
            <h1 className="text-4xl font-extrabold font-heading text-secondary-foreground tracking-tight">
              Your health, delivered right to your door.
            </h1>
            <p className="text-secondary-foreground/80 font-sans text-lg">
              Order medicines effortlessly, track your prescriptions, and get fast delivery from trusted local pharmacies.
            </p>
          </div>
          
          <div className="absolute -right-20 -bottom-20 w-96 h-96 bg-white/20 rounded-full blur-3xl"></div>
          <div className="absolute -top-20 -left-20 w-72 h-72 bg-white/30 rounded-full blur-3xl"></div>
        </div>

      </div>
    </div>
  );
}
