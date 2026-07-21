import React, { useState } from "react";
import { useToast } from "./Notifications.js";
import { 
  Rocket, Mail, Lock, User as UserIcon, ArrowRight, Eye, EyeOff, Loader2
} from "lucide-react";
import { motion } from "motion/react";

interface AuthPagesProps {
  initialMode: "login" | "signup";
  onAuthSuccess: (token: string, user: { id: string; email: string; full_name: string }) => void;
  onNavigateToLanding: () => void;
}

export default function AuthPages({
  initialMode,
  onAuthSuccess,
  onNavigateToLanding
}: AuthPagesProps) {
  const [mode, setMode] = useState<"login" | "signup">(initialMode);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const { showToast } = useToast();

  const handleToggleMode = () => {
    setErrorMsg(null);
    setMode(mode === "login" ? "signup" : "login");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    // Basic frontend validations
    if (!email || !password) {
      setErrorMsg("Email and password are required.");
      return;
    }

    // Email format validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setErrorMsg("Please enter a valid email address (e.g., name@domain.com).");
      return;
    }

    if (mode === "signup") {
      if (!fullName) {
        setErrorMsg("Full name is required.");
        return;
      }
      if (password !== confirmPassword) {
        setErrorMsg("Passwords do not match.");
        return;
      }
      
      if (password.length < 6) {
        setErrorMsg("Password must be at least 6 characters long.");
        return;
      }
    }

    setIsLoading(true);

    try {
      const endpoint = mode === "login" ? "/api/auth/login" : "/api/auth/signup";
      const body = mode === "login" 
        ? { email, password }
        : { full_name: fullName, email, password, confirm_password: confirmPassword };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(body)
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Authentication failed. Please check credentials.");
      }

      // Success
      showToast(mode === "login" ? "Logged in successfully." : "Account created successfully!", "success");
      onAuthSuccess(data.token, data.user);
    } catch (err: any) {
      setErrorMsg(err.message || "Could not connect to server.");
      showToast(err.message || "Authentication failed.", "error");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-[#020617] text-slate-100 flex flex-col items-center justify-center p-6 overflow-hidden font-sans">
      {/* Aurora Radial Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-brand-purple/10 rounded-full blur-[140px] pointer-events-none z-0"></div>
      
      {/* Floating back button to return to landing */}
      <button 
        onClick={onNavigateToLanding}
        className="absolute top-8 left-8 text-xs font-semibold text-slate-400 hover:text-white transition-colors flex items-center gap-1.5 cursor-pointer no-print"
      >
        ← Back to Overview
      </button>

      <div className="relative z-10 w-full max-w-md">
        {/* Branding */}
        <div className="text-center mb-8 flex flex-col items-center">
          <button 
            onClick={onNavigateToLanding}
            className="w-11 h-11 rounded-2xl bg-gradient-to-br from-brand-purple to-brand-cyan flex items-center justify-center shadow-lg cursor-pointer transition-transform hover:scale-105"
          >
            <Rocket className="w-6 h-6 text-slate-950" />
          </button>
          <h2 className="text-2xl font-black font-display text-white tracking-tight mt-4">
            FounderOS <span className="text-brand-purple">AI</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            {mode === "login" 
              ? "Access your private sandbox workspace." 
              : "Launch your autonomous business advisor sandbox."}
          </p>
        </div>

        {/* Master Auth Card Container */}
        <motion.div 
          layout
          className="glass-card p-6 sm:p-8 rounded-3xl relative overflow-hidden"
        >
          {/* Top colored aesthetic bar */}
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-brand-purple to-brand-cyan"></div>

          {errorMsg && (
            <div className="mb-4 p-3 bg-rose-950/40 border border-rose-500/20 rounded-xl text-xs text-rose-300 leading-relaxed text-center">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* FULL NAME (Signup only) */}
            {mode === "signup" && (
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300">Full Name</label>
                <div className="relative">
                  <UserIcon className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="E.g., Sarah Jenkins"
                    className="w-full bg-slate-950 border border-white/10 hover:border-white/20 rounded-xl pl-9 pr-4 py-2.5 text-xs text-white focus:outline-none focus:border-brand-purple focus:ring-1 focus:ring-brand-purple placeholder:text-slate-600 transition-all"
                    required
                  />
                </div>
              </div>
            )}

            {/* EMAIL */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300">Email Address</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.com"
                  className="w-full bg-slate-950 border border-white/10 hover:border-white/20 rounded-xl pl-9 pr-4 py-2.5 text-xs text-white focus:outline-none focus:border-brand-purple focus:ring-1 focus:ring-brand-purple placeholder:text-slate-600 transition-all"
                  required
                />
              </div>
            </div>

            {/* PASSWORD */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <label className="text-xs font-semibold text-slate-300">Password</label>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-slate-950 border border-white/10 hover:border-white/20 rounded-xl pl-9 pr-10 py-2.5 text-xs text-white focus:outline-none focus:border-brand-purple focus:ring-1 focus:ring-brand-purple placeholder:text-slate-600 transition-all"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 p-0.5 rounded transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {/* CONFIRM PASSWORD (Signup only) */}
            {mode === "signup" && (
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-300">Confirm Password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-slate-950 border border-white/10 hover:border-white/20 rounded-xl pl-9 pr-10 py-2.5 text-xs text-white focus:outline-none focus:border-brand-purple focus:ring-1 focus:ring-brand-purple placeholder:text-slate-600 transition-all"
                    required
                  />
                </div>
              </div>
            )}

            {/* Submit CTA button */}
            <button
              type="submit"
              className="w-full bg-gradient-to-r from-brand-purple to-brand-cyan hover:scale-[1.01] active:scale-[0.99] text-slate-950 font-bold py-3 rounded-xl transition-all flex items-center justify-center gap-2 mt-6 cursor-pointer text-xs"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  {mode === "login" ? "Deploy Active Session" : "Create My Workspace"}
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {/* Toggle login / signup state */}
          <div className="mt-6 pt-6 border-t border-white/5 text-center">
            <button
              onClick={handleToggleMode}
              className="text-xs text-slate-400 hover:text-brand-cyan transition-colors font-medium cursor-pointer"
            >
              {mode === "login" 
                ? "Don't have an account? Create one here →" 
                : "Already have an account? Sign in here →"}
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
