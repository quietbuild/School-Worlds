import { useLocation } from "wouter";
import { useListWorlds, getListWorldsQueryKey } from "@workspace/api-client-react";
import { motion } from "framer-motion";
import { Lock, Globe, ChevronRight } from "lucide-react";

export default function Worlds() {
  const [, setLocation] = useLocation();
  const { data: worlds, isLoading } = useListWorlds({ query: { queryKey: getListWorldsQueryKey() } });

  const displayName = localStorage.getItem("displayName") || "User";

  const handleWorldClick = (worldId: string, isLocked: boolean) => {
    if (isLocked) return;
    localStorage.setItem("currentWorld", worldId);
    setLocation(`/worlds/${worldId}`);
  };

  const worldColors = [
    { from: "#7c3aed", to: "#db2777", glow: "rgba(124,58,237,0.5)" },
    { from: "#0891b2", to: "#7c3aed", glow: "rgba(8,145,178,0.5)" },
    { from: "#d97706", to: "#dc2626", glow: "rgba(217,119,6,0.5)" },
  ];

  return (
    <div className="flex-1 flex flex-col relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute -top-32 -right-32 w-96 h-96 rounded-full bg-purple-700/20 blur-3xl" />
        <div className="absolute bottom-0 -left-20 w-72 h-72 rounded-full bg-pink-700/20 blur-3xl" />
      </div>

      <div className="relative z-10 p-6 space-y-6">
        {/* Header */}
        <div className="pt-8 pb-2">
          <p className="text-purple-300 font-semibold">Hey, {displayName}</p>
          <h1 className="text-4xl font-black tracking-tight text-white mt-1">
            Choose Your <span className="grad-text">World</span>
          </h1>
        </div>

        {/* World Cards */}
        <div className="space-y-4">
          {isLoading ? (
            Array.from({ length: 2 }).map((_, i) => (
              <div key={i} className="h-36 rounded-3xl bg-white/5 animate-pulse" />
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
                    boxShadow: world.isLocked ? "none" : `0 8px 32px ${colors.glow}`,
                  }}
                >
                  {/* Pattern overlay */}
                  {!world.isLocked && (
                    <div className="absolute inset-0 opacity-10"
                      style={{
                        backgroundImage: "radial-gradient(circle at 80% 20%, white 1px, transparent 1px)",
                        backgroundSize: "24px 24px"
                      }}
                    />
                  )}

                  <div className="relative flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${
                        world.isLocked ? "bg-white/10" : "bg-white/20 backdrop-blur-sm"
                      }`}>
                        {world.isLocked
                          ? <Lock className="w-6 h-6 text-white/60" />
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
                    {!world.isLocked && (
                      <ChevronRight className="w-6 h-6 text-white/80 flex-shrink-0" />
                    )}
                    {world.isLocked && (
                      <div className="px-3 py-1 bg-white/10 rounded-full">
                        <span className="text-xs text-white/60 font-bold uppercase tracking-wider">Locked</span>
                      </div>
                    )}
                  </div>
                </motion.div>
              );
            })
          )}
        </div>

        {/* Instagram hint */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-4 p-4 rounded-2xl bg-white/5 border border-white/10 text-center"
        >
          <p className="text-white/50 text-sm">Share the link from your Instagram bio</p>
        </motion.div>
      </div>
    </div>
  );
}
