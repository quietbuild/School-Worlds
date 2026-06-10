import { useState } from "react";
import { useLocation } from "wouter";
import { useAdminLogin } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";
import { Lock, Eye, EyeOff } from "lucide-react";

export default function AdminLogin() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [password, setPassword] = useState("");
  const [showPw, setShowPw] = useState(false);

  const login = useAdminLogin({
    mutation: {
      onSuccess: (data) => {
        localStorage.setItem("adminSession", JSON.stringify(data));
        setLocation("/admin/dashboard");
      },
      onError: () => toast({ title: "Wrong password", description: "Try again.", variant: "destructive" }),
    },
  });

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-6 min-h-screen">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-sm space-y-8"
      >
        {/* Icon */}
        <div className="flex flex-col items-center gap-4">
          <div className="w-24 h-24 rounded-3xl bg-grad-primary flex items-center justify-center glow-purple">
            <Lock className="w-12 h-12 text-white" />
          </div>
          <div className="text-center">
            <h1 className="text-3xl font-black text-white">Admin Access</h1>
            <p className="text-white/40 mt-1 text-sm">This page is hidden from regular users</p>
          </div>
        </div>

        <form onSubmit={e => { e.preventDefault(); login.mutate({ data: { password } }); }} className="space-y-4">
          <div className="relative">
            <input
              type={showPw ? "text" : "password"}
              placeholder="Enter admin password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              data-testid="input-password"
              className="w-full h-16 rounded-2xl glass-strong text-white text-lg font-bold text-center placeholder-white/25 focus:outline-none focus:ring-2 focus:ring-fuchsia-500/60 transition-all pr-14"
              required
            />
            <button type="button" onClick={() => setShowPw(!showPw)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60 transition-colors">
              {showPw ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>
          <button type="submit" disabled={!password || login.isPending} data-testid="button-login"
            className="w-full h-16 rounded-2xl bg-grad-primary text-white font-black text-xl glow-purple disabled:opacity-30 active:scale-95 transition-all">
            {login.isPending ? "Checking..." : "Enter"}
          </button>
        </form>
      </motion.div>
    </div>
  );
}
