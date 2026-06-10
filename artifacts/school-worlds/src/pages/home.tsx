import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { motion } from "framer-motion";

export default function Home() {
  const [, setLocation] = useLocation();
  const [name, setName] = useState("");

  useEffect(() => {
    const existingName = localStorage.getItem("displayName");
    if (existingName) {
      setLocation("/worlds");
    }
  }, [setLocation]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) return;
    localStorage.setItem("displayName", name.trim());
    setLocation("/worlds");
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-6 bg-background relative overflow-hidden">
      <div className="absolute top-[-20%] left-[-20%] w-[140%] h-[140%] bg-gradient-to-br from-primary/20 via-background to-secondary/20 blur-3xl pointer-events-none -z-10" />
      
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-sm space-y-8"
      >
        <div className="text-center space-y-2">
          <h1 className="text-5xl font-black tracking-tighter bg-clip-text text-transparent bg-gradient-to-br from-primary to-secondary">
            SCHOOL WORLDS
          </h1>
          <p className="text-muted-foreground font-medium">The pulse of your school.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Input
              placeholder="What's your name?"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="h-14 text-lg bg-card/50 border-card-border focus-visible:ring-primary rounded-xl"
              required
              minLength={2}
            />
          </div>
          <Button 
            type="submit" 
            className="w-full h-14 text-lg font-bold rounded-xl"
            disabled={name.trim().length < 2}
          >
            ENTER
          </Button>
        </form>
      </motion.div>
    </div>
  );
}
