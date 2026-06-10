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
      onError: () => {
        toast({ title: "Wrong password", description: "Try again.", variant: "destructive" });
      },
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    login.mutate({ data: { password } });
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-6 relative overflow-hidden min-h-screen">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute -top-20 -right-20 w-72 h-72 rounded-full bg-purple-700/25 blur-3xl" />
        <div className="absolute -bottom-20 -left-20 w-72 h-72 rounded-full bg-pink-700/25 blur-3xl" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-sm space-y-8 relative z-10"
      >
        {/* Icon */}
        <div className="flex flex-col items-center gap-4">
          <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center glow-purple">
            <Lock className="w-10 h-10 text-white" />
          </div>
          <div className="text-center">
            <h1 className="text-3xl font-black text-white">Admin Access</h1>
            <p className="text-white/40 mt-1">Enter your password to continue</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative">
            <input
              type={showPw ? "text" : "password"}
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              data-testid="input-password"
              className="w-full h-16 rounded-2xl bg-white/8 border-2 border-white/10 text-white text-lg font-bold text-center placeholder-white/20 focus:outline-none focus:border-purple-400 transition-colors pr-14"
              required
            />
            <button
              type="button"
              onClick={() => setShowPw(!showPw)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60 transition-colors"
            >
              {showPw ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>
          <button
            type="submit"
            disabled={!password || login.isPending}
            data-testid="button-login"
            className="w-full h-16 rounded-2xl bg-grad-primary text-white font-black text-lg glow-purple disabled:opacity-30 active:scale-95 transition-all"
          >
            {login.isPending ? "Checking..." : "Enter"}
          </button>
        </form>

        <p className="text-center text-white/20 text-xs">
          This page is intentionally hidden from users.
        </p>
      </motion.div>
    </div>
  );
}
