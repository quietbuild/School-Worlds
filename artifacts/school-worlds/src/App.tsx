import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";

import Home from "@/pages/home";
import Worlds from "@/pages/worlds";
import WorldPolls from "@/pages/world-polls";
import SubmitPoll from "@/pages/submit-poll";
import AdminLogin from "@/pages/admin-login";
import AdminDashboard from "@/pages/admin-dashboard";
import { Footer } from "@/components/footer";

const queryClient = new QueryClient();

function Router() {
  return (
    <div className="flex flex-col min-h-[100dvh] w-full max-w-[480px] mx-auto relative overflow-x-hidden shadow-2xl shadow-black/50">
      {/* Vivid decorative gradient orbs — visible on every page */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden max-w-[480px] mx-auto">
        <div className="absolute -top-40 -left-20 w-[340px] h-[340px] rounded-full bg-fuchsia-600/35 blur-[80px]" />
        <div className="absolute top-1/3 -right-24 w-[280px] h-[280px] rounded-full bg-purple-600/30 blur-[80px]" />
        <div className="absolute bottom-1/4 -left-16 w-[260px] h-[260px] rounded-full bg-pink-600/25 blur-[80px]" />
        <div className="absolute -bottom-20 right-0 w-[220px] h-[220px] rounded-full bg-violet-500/30 blur-[60px]" />
      </div>

      <main className="flex-1 flex flex-col w-full relative z-10">
        <Switch>
          <Route path="/" component={Home} />
          <Route path="/worlds" component={Worlds} />
          <Route path="/worlds/:worldId" component={WorldPolls} />
          <Route path="/worlds/:worldId/submit" component={SubmitPoll} />
          <Route path="/admin" component={AdminLogin} />
          <Route path="/admin/dashboard" component={AdminDashboard} />
          <Route component={NotFound} />
        </Switch>
      </main>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}
