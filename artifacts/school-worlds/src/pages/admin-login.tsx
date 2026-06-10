import { useState } from "react";
import { useLocation } from "wouter";
import { useAdminLogin } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";

export default function AdminLogin() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [password, setPassword] = useState("");

  const login = useAdminLogin({
    mutation: {
      onSuccess: (data) => {
        localStorage.setItem("adminSession", JSON.stringify(data));
        setLocation("/admin/dashboard");
      },
      onError: () => {
        toast({
          title: "Error",
          description: "Invalid password",
          variant: "destructive"
        });
      }
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    login.mutate({ data: { password } });
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-6 bg-background">
      <div className="w-full max-w-sm space-y-8">
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-black tracking-tighter">ADMIN</h1>
          <p className="text-muted-foreground">Enter password to continue.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="h-14 text-lg bg-card border-card-border rounded-xl text-center"
            required
          />
          <Button 
            type="submit" 
            className="w-full h-14 text-lg font-bold rounded-xl"
            disabled={login.isPending || !password}
          >
            LOGIN
          </Button>
        </form>
      </div>
    </div>
  );
}
