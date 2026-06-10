import { useEffect } from "react";
import { useLocation } from "wouter";
import { 
  useListPendingPolls,
  useApprovePoll,
  useRejectPoll,
  getListPendingPollsQueryKey
} from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { useQueryClient } from "@tanstack/react-query";
import { Check, X } from "lucide-react";

export default function AdminDashboard() {
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();

  useEffect(() => {
    const session = localStorage.getItem("adminSession");
    if (!session) {
      setLocation("/admin");
    }
  }, [setLocation]);

  const { data: pendingPolls, isLoading } = useListPendingPolls({
    query: {
      queryKey: getListPendingPollsQueryKey()
    }
  });

  const approvePoll = useApprovePoll({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListPendingPollsQueryKey() });
      }
    }
  });

  const rejectPoll = useRejectPoll({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListPendingPollsQueryKey() });
      }
    }
  });

  const handleLogout = () => {
    localStorage.removeItem("adminSession");
    setLocation("/");
  };

  return (
    <div className="flex-1 flex flex-col p-6 space-y-6">
      <div className="flex items-center justify-between pt-8 pb-4">
        <h1 className="text-2xl font-black">DASHBOARD</h1>
        <Button variant="ghost" onClick={handleLogout}>LOGOUT</Button>
      </div>

      <div className="space-y-4">
        <h2 className="font-bold text-muted-foreground uppercase tracking-widest text-sm">Pending Polls</h2>
        
        {isLoading ? (
          <div className="animate-pulse space-y-4">
            <div className="h-24 bg-card rounded-xl" />
            <div className="h-24 bg-card rounded-xl" />
          </div>
        ) : pendingPolls?.length === 0 ? (
          <div className="p-8 text-center text-muted-foreground bg-card rounded-xl">
            No pending polls.
          </div>
        ) : (
          pendingPolls?.map(poll => (
            <div key={poll.id} className="p-4 bg-card border border-card-border rounded-xl space-y-4">
              <div>
                <p className="font-bold text-lg">{poll.question}</p>
                <p className="text-xs text-muted-foreground mt-1">By: {poll.submittedBy || "Unknown"}</p>
              </div>
              <div className="flex gap-2">
                <Button 
                  variant="destructive" 
                  className="flex-1"
                  onClick={() => rejectPoll.mutate({ pollId: poll.id })}
                  disabled={rejectPoll.isPending || approvePoll.isPending}
                >
                  <X className="w-4 h-4 mr-2" /> REJECT
                </Button>
                <Button 
                  className="flex-1 bg-primary text-primary-foreground hover:bg-primary/90"
                  onClick={() => approvePoll.mutate({ pollId: poll.id })}
                  disabled={rejectPoll.isPending || approvePoll.isPending}
                >
                  <Check className="w-4 h-4 mr-2" /> APPROVE
                </Button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
