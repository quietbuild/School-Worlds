import { useState } from "react";
import { useLocation } from "wouter";
import { useListWorlds, getListWorldsQueryKey } from "@workspace/api-client-react";
import { motion, AnimatePresence } from "framer-motion";
import { Lock, Globe, ChevronRight, Shield, LogOut } from "lucide-react";

export default function Worlds() {
  const [, setLocation] = useLocation();
  const { data: worlds, isLoading } = useListWorlds({ query: { queryKey: getListWorldsQueryKey() } });
  const [lockTaps, setLockTaps] = useState(0);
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

  // Secret: tap the lock icon 3 times to reveal admin login
  const handleLockTap = () => {
    const next = lockTaps + 1;
    setLockTaps(next);
    if (next >= 3) {
      setLockTaps(0);
      setLocation("/admin");
    }
  };

  const worldColors = [
    { from: "#7c3aed", to: "#db2777", glow: "rgba(124,58,237,0.55)" },
    { from: "#0891b2", to: "#7c3aed", glow: "rgba(8,145,178,0.45)" },
    { from: "#d97706", to: "#dc2626", glow: "rgba(217,119,6,0.45)" },
  ];

  return (
    <div className="flex-1 flex flex-col relative overflow-hidden">
      {/* Background blobs */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute -top-32 -right-32 w-96 h-96 rounded-full bg-purple-500/30 blur-3xl" />
        <div className="absolute bottom-0 -left-20 w-72 h-72 rounded-full bg-pink-500/30 blur-3xl" />
        <div className="absolute top-1/2 left-0 w-48 h-48 rounded-full bg-fuchsia-600/20 blur-2xl" />
      </div>

      <div className="relative z-10 p-6 space-y-5">
        {/* Header */}
        <div className="pt-8 pb-1 flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2">
              <p className="text-purple-300 font-semibold">Hey, {displayName}</p>
              <button
                onClick={() => setShowNameChange(!showNameChange)}
                data-testid="button-change-name"
                className="text-white/25 text-xs underline underline-offset-2 hover:text-white/50 transition-colors"
              >
                Not you?
              </button>
            </div>
            <h1 className="text-4xl font-black tracking-tight text-white mt-1">
              Choose Your <span className="grad-text">World</span>
            </h1>
          </div>

          {/* Admin badge — only shown when logged in */}
          {isAdmin ? (
            <button
              onClick={() => setLocation("/admin/dashboard")}
              data-testid="button-admin-badge"
              className="flex items-center gap-2 px-3 py-2 rounded-2xl bg-gradient-to-r from-yellow-500/20 to-orange-500/20 border border-yellow-500/30 text-yellow-400 text-xs font-black uppercase tracking-wider glow-orange active:scale-90 transition-transform mt-1"
            >
              <Shield className="w-4 h-4" />
              Admin
            </button>
          ) : (
            /* Secret 3-tap lock — invisible to regular users */
            <button
              onClick={handleLockTap}
              data-testid="button-secret-admin"
              className="w-8 h-8 flex items-center justify-center opacity-0 active:opacity-10"
              aria-label=""
            >
              <Lock className="w-4 h-4 text-white" />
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
              <div className="flex gap-2 p-4 rounded-2xl bg-white/8 border border-white/12">
                <input
                  autoFocus
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Your new name..."
                  data-testid="input-new-name"
                  className="flex-1 h-11 rounded-xl bg-white/10 border border-white/15 text-white font-bold px-4 placeholder-white/25 focus:outline-none focus:border-purple-400 text-sm"
                  minLength={2}
                />
                <button
                  type="submit"
                  disabled={newName.trim().length < 2}
                  className="h-11 px-4 rounded-xl bg-grad-primary text-white font-black text-sm disabled:opacity-40 active:scale-95 transition-transform"
                >
                  Save
                </button>
                <button
                  type="button"
                  onClick={() => {
                    localStorage.clear();
                    setLocation("/");
                  }}
                  data-testid="button-logout-user"
                  className="h-11 px-3 rounded-xl bg-white/8 text-white/40 flex items-center justify-center active:scale-95 transition-transform"
                  title="Log out completely"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            </motion.form>
          )}
        </AnimatePresence>

        {/* Admin mode banner */}
        {isAdmin && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center justify-between p-4 rounded-2xl bg-gradient-to-r from-yellow-500/15 to-orange-500/10 border border-yellow-500/25"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-yellow-500/20 flex items-center justify-center">
                <Shield className="w-5 h-5 text-yellow-400" />
              </div>
              <div>
                <p className="text-yellow-400 font-black text-sm">Admin Mode Active</p>
                <p className="text-white/40 text-xs">You can approve and manage polls</p>
              </div>
            </div>
            <button
              onClick={() => setLocation("/admin/dashboard")}
              className="px-3 py-1.5 rounded-xl bg-yellow-500/20 text-yellow-400 text-xs font-black border border-yellow-500/30 active:scale-95 transition-transform"
            >
              Open Panel
            </button>
          </motion.div>
        )}

        {/* World Cards */}
        <div className="space-y-4">
          {isLoading ? (
            Array.from({ length: 2 }).map((_, i) => (
              <div key={i} className="h-36 rounded-3xl bg-white/8 animate-pulse" />
            ))
          ) : (
            worlds?.map((world, index) => {
              const colors = worldColors[index % worldColors.length];
              return (
                <motion.div
                  key={world.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.15 }}
                  onClick={() => handleWorldClick(world.id, world.isLocked)}
                  data-testid={`world-card-${world.id}`}
                  className={`relative p-6 rounded-3xl overflow-hidden transition-all ${
                    world.isLocked
                      ? "opacity-50 cursor-not-allowed"
                      : "cursor-pointer active:scale-95 hover:scale-[1.02]"
                  }`}
                  style={{
                    background: world.isLocked
                      ? "rgba(255,255,255,0.05)"
                      : `linear-gradient(135deg, ${colors.from}, ${colors.to})`,
                    boxShadow: world.isLocked ? "none" : `0 8px 40px ${colors.glow}`,
                  }}
                >
                  {!world.isLocked && (
                    <div
                      className="absolute inset-0 opacity-10"
                      style={{
                        backgroundImage: "radial-gradient(circle at 80% 20%, white 1px, transparent 1px)",
                        backgroundSize: "22px 22px",
                      }}
                    />
                  )}
                  <div className="relative flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${
                        world.isLocked ? "bg-white/10" : "bg-white/25 backdrop-blur-sm"
                      }`}>
                        {world.isLocked
                          ? <Lock className="w-6 h-6 text-white/50" />
                          : <Globe className="w-6 h-6 text-white" />
                        }
                      </div>
                      <div>
                        <h2 className="text-xl font-black text-white">{world.name}</h2>
                        <p className="text-sm text-white/70 mt-0.5">
                          {world.isLocked ? "Coming soon..." : world.description || "Tap to enter"}
                        </p>
                      </div>
                    </div>
                    {!world.isLocked && <ChevronRight className="w-6 h-6 text-white/80 flex-shrink-0" />}
                    {world.isLocked && (
                      <div className="px-3 py-1 bg-white/10 rounded-full">
                        <span className="text-xs text-white/50 font-bold uppercase tracking-wider">Locked</span>
                      </div>
                    )}
                  </div>
                </motion.div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
