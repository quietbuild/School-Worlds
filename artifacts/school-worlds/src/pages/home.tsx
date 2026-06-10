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
    { icon: <Vote className="w-5 h-5" />, col: "text-fuchsia-400", bg: "bg-fuchsia-500/20", text: "Vote on polls about your school" },
    { icon: <Star className="w-5 h-5" />, col: "text-pink-400",    bg: "bg-pink-500/20",    text: "Submit your own questions" },
    { icon: <Shield className="w-5 h-5" />, col: "text-violet-400", bg: "bg-violet-500/20", text: "100% anonymous — no account needed" },
  ];

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-6 min-h-screen">
      <motion.div
        initial={{ opacity: 0, scale: 0.93 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.45, ease: "easeOut" }}
        className="w-full max-w-sm space-y-8"
      >
        {/* Logo */}
        <div className="text-center space-y-3">
          <motion.div initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.1 }}>
            <h1 className="text-7xl font-black tracking-tighter grad-text leading-[0.88]">
              SCHOOL<br />WORLDS
            </h1>
          </motion.div>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.25 }}
            className="text-white/70 font-bold text-xl">
            Vote. React. Repeat.
          </motion.p>
        </div>

        {/* What is this? */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="glass rounded-3xl p-5 space-y-4"
        >
          <p className="text-white/40 text-xs font-black uppercase tracking-widest">What is School Worlds?</p>
          <p className="text-white/85 text-sm leading-relaxed">
            A viral poll platform for your school. Vote, submit questions, and see what everyone really thinks — no sign-up needed.
          </p>
          <div className="space-y-2.5">
            {features.map(({ icon, col, bg, text }, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className={`w-9 h-9 rounded-xl ${bg} flex items-center justify-center ${col} flex-shrink-0`}>
                  {icon}
                </div>
                <span className="text-white/75 text-sm font-medium">{text}</span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Form */}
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
            className="w-full h-16 rounded-2xl glass-strong text-white text-xl font-bold text-center placeholder-white/30 focus:outline-none focus:ring-2 focus:ring-fuchsia-500/60 transition-all"
            required
            minLength={2}
            data-testid="input-name"
          />
          <button
            type="submit"
            disabled={name.trim().length < 2}
            data-testid="button-enter"
            className="w-full h-16 rounded-2xl bg-grad-primary text-white text-xl font-black tracking-wide glow-purple disabled:opacity-40 disabled:cursor-not-allowed transition-all active:scale-95 hover:scale-[1.02]"
          >
            LET'S GO
          </button>
        </motion.form>
      </motion.div>
    </div>
  );
}
