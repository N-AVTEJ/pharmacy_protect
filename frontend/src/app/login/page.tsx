"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Lock, User, Sparkles } from "lucide-react";
import { api } from "@/services/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function AdminLoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    const formData = new FormData(e.currentTarget);
    try {
      // POST directly to the Flask login endpoint
      const { data } = await api.post("/login", formData, {
        headers: { "Content-Type": "multipart/form-data" }
      });
      // The python backend handles session headers automatically because we use withCredentials
      if (data.status === "success" || data.redirect === "dashboard" || data.redirect?.includes("dashboard")) {
        router.push("/dashboard");
      } else if (data.status === "unauthorized" || data.error) {
        setError(data.message || data.error || "Invalid username or password");
      } else {
        // Assume success if no explicit error since we passed
        router.push("/dashboard");
      }
    } catch (err: any) {
      setError(err.message || "Login failed. Check server connection.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex w-full bg-background selection:bg-primary/20">
      {/* Left side Branding Panel - Hidden on Mobile */}
      <div className="hidden lg:flex w-1/2 bg-gradient-to-br from-primary to-primary-container p-12 flex-col justify-between relative overflow-hidden">
        <div className="relative z-10">
          <div className="w-12 h-12 rounded-xl bg-white/20 backdrop-blur flex items-center justify-center text-white mb-6 shadow-xl">
            <Sparkles className="w-6 h-6" />
          </div>
          <h1 className="text-4xl font-extrabold font-heading text-white tracking-tight leading-tight">
            Smart Ecosystem for<br />Modern Pharmacies.
          </h1>
          <p className="mt-4 text-primary-foreground/80 font-sans text-lg max-w-sm">
            AI-powered insights, seamless billing, and intelligent inventory tracking, built for medical professionals.
          </p>
        </div>

        {/* Decorative elements */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] border border-white/10 rounded-full"></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] border border-white/10 rounded-full"></div>
        
        {/* Animated abstract pills */}
        <motion.div 
          animate={{ y: [0, -20, 0], rotate: [0, 10, 0] }} 
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
          className="absolute right-20 top-40 w-32 h-12 rounded-full bg-white/10 backdrop-blur rotate-45 border border-white/20"
        />
        <motion.div 
          animate={{ y: [0, 30, 0], rotate: [0, -15, 0] }} 
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut", delay: 1 }}
          className="absolute right-40 bottom-40 w-24 h-24 rounded-full bg-secondary/10 backdrop-blur -rotate-12 border border-white/20"
        />
      </div>

      {/* Right side Login Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-card relative z-10 shadow-[-20px_0_40px_rgba(0,0,0,0.02)]">
        <div className="w-full max-w-md space-y-8">
          <div className="text-center">
            <h2 className="text-3xl font-extrabold font-heading text-foreground">Welcome Back</h2>
            <p className="text-muted-foreground mt-2 font-sans">Sign in to your clinical dashboard</p>
          </div>

          <AnimatePresence>
            {error && (
              <motion.div 
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="p-4 rounded-xl bg-destructive/10 text-destructive text-sm font-semibold text-center border border-destructive/20"
              >
                {error}
              </motion.div>
            )}
          </AnimatePresence>

          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="username">Username</Label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <User className="h-5 w-5 text-muted-foreground" />
                </div>
                <Input
                  id="username"
                  name="username"
                  type="text"
                  placeholder="admin"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="pl-10 h-12 rounded-xl bg-muted/50 border-transparent focus:bg-transparent"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-muted-foreground" />
                </div>
                <Input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10 pr-10 h-12 rounded-xl bg-muted/50 border-transparent focus:bg-transparent"
                />
                <button
                  type="button"
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-muted-foreground hover:text-foreground transition-colors"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>

            <Button 
              type="submit" 
              disabled={isLoading}
              className="w-full h-12 text-base rounded-xl font-bold bg-primary hover:bg-primary-container transition-all shadow-lg shadow-primary/25 relative overflow-hidden group"
            >
              {isLoading ? (
                <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <span className="flex items-center gap-2">
                  Sign In
                  <motion.div className="inline-block" whileHover={{ x: 5 }}>→</motion.div>
                </span>
              )}
            </Button>
            
            <div className="flex gap-2 justify-center pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="text-xs text-muted-foreground w-1/2 rounded-lg"
                onClick={() => { setUsername("admin"); setPassword("admin123"); }}
              >
                Auto-fill Admin
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="text-xs text-muted-foreground w-1/2 rounded-lg"
                onClick={() => { setUsername("staff1"); setPassword("staff123"); }}
              >
                Auto-fill Staff
              </Button>
            </div>
          </form>

          <div className="text-center">
            <a href="/customer/login" className="text-sm font-semibold text-primary hover:underline hover:text-primary-container transition-colors">
              Access Customer Portal
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
