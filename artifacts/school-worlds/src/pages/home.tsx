import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { Vote, Star, Shield } from "lucide-react";

export default function Home() {
  const [, setLocation] = useLocation();
  const [name, setName] = useState("");

  useEffect(() => {
    if (localStorage.getItem("displayName")) setLocation("/worlds");
  }, [setLocation]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) return;
    localStorage.setItem("displayName", name.trim());
    setLocation("/worlds");
  };

  const features = [
    { icon: <Vote className="w-5 h-5" />, text: "Vote on polls from your school" },
    { icon: <Star className="w-5 h-5" />, text: "Submit your own questions" },
    { icon: <Shield className="w-5 h-5" />, text: "100% anonymous — no account needed" },
  ];

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-6 relative overflow-hidden min-h-screen">
      {/* Vivid background blobs */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-28 -left-28 w-96 h-96 rounded-full bg-purple-500/40 blur-3xl" />
        <div className="absolute -bottom-28 -right-28 w-96 h-96 rounded-full bg-pink-500/40 blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 rounded-full bg-violet-600/30 blur-3xl" />
        <div className="absolute top-1/4 right-0 w-48 h-48 rounded-full bg-fuchsia-500/25 blur-2xl" />
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.92 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.45, ease: "easeOut" }}
        className="w-full max-w-sm space-y-8 relative z-10"
      >
        {/* Title */}
        <div className="text-center space-y-2">
          <motion.div initial={{ y: -16, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.1 }}>
            <h1 className="text-7xl font-black tracking-tighter grad-text leading-[0.9]">
              SCHOOL<br />WORLDS
            </h1>
          </motion.div>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.25 }} className="text-purple-200 font-bold text-lg">
            Vote. React. Repeat.
          </motion.p>
        </div>

        {/* What is this? */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="rounded-2xl bg-white/8 border border-white/12 p-4 space-y-3"
        >
          <p className="text-white/60 text-xs font-black uppercase tracking-widest">What is School Worlds?</p>
          <p className="text-white/80 text-sm leading-relaxed">
            A place for students to vote on fun polls about their school — from best teachers to spiciest canteen food. No account needed.
          </p>
          <div className="space-y-2">
            {features.map(({ icon, text }, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-purple-500/30 flex items-center justify-center text-purple-300 flex-shrink-0">
                  {icon}
                </div>
                <span className="text-white/70 text-sm">{text}</span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Name form */}
        <motion.form
          initial={{ y: 16, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4 }}
          onSubmit={handleSubmit}
          className="space-y-3"
        >
          <input
            autoFocus
            placeholder="Enter your name to start..."
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full h-16 rounded-2xl bg-white/10 border-2 border-white/20 text-white text-xl font-bold text-center placeholder-white/30 focus:outline-none focus:border-purple-400 transition-colors"
            required
            minLength={2}
            data-testid="input-name"
          />
          <button
            type="submit"
            disabled={name.trim().length < 2}
            data-testid="button-enter"
            className="w-full h-16 rounded-2xl bg-grad-primary text-white text-xl font-black tracking-wider glow-purple disabled:opacity-40 disabled:cursor-not-allowed transition-all active:scale-95 hover:scale-[1.02]"
          >
            LET'S GO
          </button>
        </motion.form>
      </motion.div>
    </div>
  );
}
