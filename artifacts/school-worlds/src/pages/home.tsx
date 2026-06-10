import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";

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

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-6 relative overflow-hidden min-h-screen">
      {/* Background blobs */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-20 -left-20 w-80 h-80 rounded-full bg-purple-600/30 blur-3xl" />
        <div className="absolute -bottom-20 -right-20 w-80 h-80 rounded-full bg-pink-600/30 blur-3xl" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full bg-violet-700/20 blur-3xl" />
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="w-full max-w-sm space-y-10 relative z-10"
      >
        {/* Logo */}
        <div className="text-center space-y-3">
          <motion.div
            initial={{ y: -20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.1 }}
          >
            <h1 className="text-6xl font-black tracking-tighter grad-text leading-none">
              SCHOOL
            </h1>
            <h1 className="text-6xl font-black tracking-tighter grad-text leading-none">
              WORLDS
            </h1>
          </motion.div>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="text-purple-300 font-semibold text-lg"
          >
            Vote. React. Repeat.
          </motion.p>
        </div>

        {/* Form */}
        <motion.form
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4 }}
          onSubmit={handleSubmit}
          className="space-y-4"
        >
          <input
            autoFocus
            placeholder="Enter your name..."
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full h-16 rounded-2xl bg-white/10 border-2 border-white/20 text-white text-xl font-bold text-center placeholder-white/40 focus:outline-none focus:border-purple-400 transition-colors backdrop-blur-sm"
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

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="text-center text-white/30 text-sm"
        >
          No account needed. Just your name.
        </motion.p>
      </motion.div>
    </div>
  );
}
