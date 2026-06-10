import { useLocation } from "wouter";
import { useListWorlds, getListWorldsQueryKey } from "@workspace/api-client-react";
import { motion } from "framer-motion";
import { Lock } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function Worlds() {
  const [, setLocation] = useLocation();
  const { data: worlds, isLoading } = useListWorlds({
    query: {
      queryKey: getListWorldsQueryKey()
    }
  });

  const handleWorldClick = (worldId: string, isLocked: boolean) => {
    if (isLocked) return;
    localStorage.setItem("currentWorld", worldId);
    setLocation(`/worlds/${worldId}`);
  };

  return (
    <div className="flex-1 flex flex-col p-6 space-y-6">
      <div className="pt-8 pb-4">
        <h1 className="text-3xl font-black tracking-tight">SELECT WORLD</h1>
        <p className="text-muted-foreground">Find your school.</p>
      </div>

      <div className="space-y-4 flex-1">
        {isLoading ? (
          <>
            <Skeleton className="h-32 w-full rounded-2xl" />
            <Skeleton className="h-32 w-full rounded-2xl" />
          </>
        ) : worlds?.length === 0 ? (
          <div className="text-center p-8 text-muted-foreground">No worlds found.</div>
        ) : (
          worlds?.map((world, index) => (
            <motion.div
              key={world.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              onClick={() => handleWorldClick(world.id, world.isLocked)}
              className={`relative p-6 rounded-2xl border-2 transition-all ${
                world.isLocked 
                  ? "bg-card/30 border-muted opacity-60 grayscale" 
                  : "bg-card border-card-border hover:border-primary cursor-pointer hover:shadow-[0_0_20px_rgba(57,255,20,0.2)] active:scale-95"
              }`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold">{world.name}</h2>
                  {world.description && (
                    <p className="text-sm text-muted-foreground mt-1">{world.description}</p>
                  )}
                </div>
                {world.isLocked && <Lock className="w-6 h-6 text-muted-foreground" />}
              </div>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}
