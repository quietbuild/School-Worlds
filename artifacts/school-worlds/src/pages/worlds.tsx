import { useState } from "react";
import { useLocation } from "wouter";
import { useListWorlds, getListWorldsQueryKey } from "@workspace/api-client-react";
import { motion, AnimatePresence } from "framer-motion";
import { Lock, Globe, ChevronRight, Shield, LogOut } from "lucide-react";

export default function Worlds() {
  const [, setLocation] = useLocation();
  const { data: worlds, isLoading } = useListWorlds({ query: { queryKey: getListWorldsQueryKey() } });
  const [showNameChange, setShowNameChange] = useState(false);
  const [newName, setNewName] = useState("");

  const displayName = localStorage.getItem("displayName") || "User";
  const adminSession = (() => {
    try { return JSON.parse(localStorage.getItem("adminSession") || "null"); } catch { return null; }
  })();
  const isAdmin = !!adminSession;

  const handleWorldClick = (worldId: string, isLocked: boolean) => {
    if (isLocked) return;
    localStorage.setItem("currentWorld", worldId);
    setLocation(`/worlds/${worldId}`);
  };

  const handleChangeName = (e: React.FormEvent) => {
    e.preventDefault();
    if (newName.trim().length >= 2) {
      localStorage.setItem("displayName", newName.trim());
      setShowNameChange(false);
      setNewName("");
      window.location.reload();
    }
  };

  const worldStyles = [
    { from: "#9333ea", to: "#ec4899", shadow: "rgba(147,51,234,0.6)" },
    { from: "#0ea5e9", to: "#8b5cf6", shadow: "rgba(14,165,233,0.5)" },
    { from: "#f59e0b", to: "#ef4444", shadow: "rgba(245,158,11,0.5)" },
  ];

  return (
    <div className="flex-1 flex flex-col p-6 space-y-5">
      {/* Header */}
      <div className="pt-8 flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <p className="text-white/70 font-semibold text-lg">Hey, {displayName}</p>
            <button
              onClick={() => setShowNameChange(!showNameChange)}
              data-testid="button-change-name"
              className="text-white/30 text-xs underline underline-offset-2 hover:text-fuchsia-400 transition-colors"
            >
              Not you?
            </button>
          </div>
          <h1 className="text-4xl font-black tracking-tight text-white mt-0.5">
            Choose Your <span className="grad-text">World</span>
          </h1>
        </div>

        {isAdmin && (
          <button
            onClick={() => setLocation("/admin/dashboard")}
            data-testid="button-admin-badge"
            className="flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-yellow-500/15 border border-yellow-500/30 text-yellow-400 text-xs font-black uppercase tracking-wider glow-orange active:scale-90 mt-2 flex-shrink-0"
          >
            <Shield className="w-4 h-4" /> Admin
          </button>
        )}
      </div>

      {/* Name change form */}
      <AnimatePresence>
        {showNameChange && (
          <motion.form
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            onSubmit={handleChangeName}
            className="overflow-hidden"
          >
            <div className="flex gap-2 p-4 rounded-2xl glass">
              <input
                autoFocus
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Your new name..."
                data-testid="input-new-name"
                className="flex-1 h-11 rounded-xl bg-white/10 border border-white/15 text-white font-bold px-4 placeholder-white/25 focus:outline-none focus:border-fuchsia-400 text-sm"
                minLength={2}
              />
              <button type="submit" disabled={newName.trim().length < 2}
                className="h-11 px-4 rounded-xl bg-grad-primary text-white font-black text-sm disabled:opacity-40 active:scale-95">
                Save
              </button>
              <button type="button" title="Log out"
                onClick={() => { localStorage.clear(); setLocation("/"); }}
                data-testid="button-logout-user"
                className="h-11 w-11 rounded-xl glass flex items-center justify-center text-white/40 active:scale-95">
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>

      {/* Admin active banner */}
      {isAdmin && (
        <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between p-4 rounded-2xl glass border border-yellow-500/20"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-yellow-500/20 flex items-center justify-center">
              <Shield className="w-5 h-5 text-yellow-400" />
            </div>
            <div>
              <p className="text-yellow-300 font-black text-sm">Admin Mode Active</p>
              <p className="text-white/40 text-xs">Approve &amp; manage polls from the panel</p>
            </div>
          </div>
          <button onClick={() => setLocation("/admin/dashboard")}
            className="px-3 py-2 rounded-xl bg-yellow-500/20 text-yellow-400 text-xs font-black border border-yellow-500/30 active:scale-95">
            Open Panel
          </button>
        </motion.div>
      )}

      {/* World Cards */}
      <div className="space-y-4">
        {isLoading ? (
          Array.from({ length: 2 }).map((_, i) => (
            <div key={i} className="h-32 rounded-3xl glass shimmer" />
          ))
        ) : worlds?.map((world, i) => {
          const s = worldStyles[i % worldStyles.length];
          return (
            <motion.div
              key={world.id}
              initial={{ opacity: 0, x: -24 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.12 }}
              onClick={() => handleWorldClick(world.id, world.isLocked)}
              data-testid={`world-card-${world.id}`}
              className={`relative p-6 rounded-3xl overflow-hidden transition-all ${
                world.isLocked ? "opacity-50 cursor-not-allowed" : "cursor-pointer active:scale-95 hover:scale-[1.02]"
              }`}
              style={world.isLocked ? { background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.08)" } : {
                background: `linear-gradient(135deg, ${s.from}, ${s.to})`,
                boxShadow: `0 12px 48px ${s.shadow}`,
              }}
            >
              {!world.isLocked && (
                <div className="absolute inset-0 opacity-[0.07]"
                  style={{ backgroundImage: "radial-gradient(circle, white 1px, transparent 1px)", backgroundSize: "20px 20px" }} />
              )}
              <div className="relative flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${world.isLocked ? "bg-white/10" : "bg-white/20 backdrop-blur-sm"}`}>
                    {world.isLocked ? <Lock className="w-6 h-6 text-white/50" /> : <Globe className="w-7 h-7 text-white" />}
                  </div>
                  <div>
                    <h2 className="text-xl font-black text-white">{world.name}</h2>
                    <p className="text-sm text-white/65 mt-0.5">{world.isLocked ? "Coming soon..." : world.description || "Tap to enter"}</p>
                  </div>
                </div>
                {!world.isLocked
                  ? <ChevronRight className="w-6 h-6 text-white/70 flex-shrink-0" />
                  : <span className="px-3 py-1 rounded-full bg-white/10 text-white/40 text-xs font-bold uppercase tracking-wider">Locked</span>
                }
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
