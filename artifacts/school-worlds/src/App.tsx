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
    <div className="flex flex-col min-h-[100dvh] w-full max-w-[480px] mx-auto bg-background relative shadow-2xl overflow-x-hidden">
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

function App() {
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

export default App;
