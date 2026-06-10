import { useState } from "react";
import { useRoute, useLocation } from "wouter";
import { 
  useListPolls, 
  useGetPoll, 
  useCastVote,
  getListPollsQueryKey,
  getGetPollQueryKey
} from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, ArrowRight, Plus } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";

export default function WorldPolls() {
  const [, params] = useRoute("/worlds/:worldId");
  const [, setLocation] = useLocation();
  const worldId = params?.worldId || "";
  const queryClient = useQueryClient();
  
  const [currentIndex, setCurrentIndex] = useState(0);

  const { data: polls, isLoading: isLoadingPolls } = useListPolls(worldId, {
    query: {
      queryKey: getListPollsQueryKey(worldId),
      enabled: !!worldId
    }
  });

  const currentPollRef = polls?.[currentIndex];

  const { data: currentPoll, isLoading: isLoadingPoll } = useGetPoll(worldId, currentPollRef?.id || 0, {
    query: {
      queryKey: getGetPollQueryKey(worldId, currentPollRef?.id || 0),
      enabled: !!worldId && !!currentPollRef?.id
    }
  });

  const castVote = useCastVote({
    mutation: {
      onSuccess: (data, variables) => {
        queryClient.setQueryData(getGetPollQueryKey(worldId, variables.pollId), data);
      }
    }
  });

  const handleVote = (optionId: number) => {
    if (!currentPoll) return;
    const voterName = localStorage.getItem("displayName");
    castVote.mutate({
      worldId,
      pollId: currentPoll.id,
      data: { optionId, voterName: voterName || undefined }
    });
  };

  const hasVoted = castVote.isSuccess;

  const nextPoll = () => {
    if (polls && currentIndex < polls.length - 1) {
      setCurrentIndex(c => c + 1);
      castVote.reset();
    }
  };

  const prevPoll = () => {
    if (currentIndex > 0) {
      setCurrentIndex(c => c - 1);
      castVote.reset();
    }
  };

  return (
    <div className="flex-1 flex flex-col relative h-full">
      <div className="flex items-center justify-between p-4 border-b border-border bg-background/80 backdrop-blur-md sticky top-0 z-20">
        <Button variant="ghost" size="icon" onClick={() => setLocation("/worlds")}>
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div className="font-bold text-sm tracking-widest text-muted-foreground uppercase">
          {polls ? `${currentIndex + 1} OF ${polls.length}` : "LOADING"}
        </div>
        <Button variant="ghost" size="icon" onClick={() => setLocation(`/worlds/${worldId}/submit`)}>
          <Plus className="w-5 h-5" />
        </Button>
      </div>

      <div className="flex-1 flex flex-col justify-center p-6 pb-24 overflow-hidden relative">
        {isLoadingPolls || (!currentPoll && isLoadingPoll) ? (
          <div className="space-y-8 w-full">
            <Skeleton className="h-24 w-full rounded-2xl" />
            <Skeleton className="h-16 w-full rounded-xl" />
            <Skeleton className="h-16 w-full rounded-xl" />
          </div>
        ) : !polls?.length || !currentPoll ? (
          <div className="text-center p-8 space-y-4">
            <div className="text-xl font-bold text-muted-foreground">No polls available</div>
            <Button onClick={() => setLocation(`/worlds/${worldId}/submit`)}>Submit the first one</Button>
          </div>
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key={currentPoll.id}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="w-full space-y-8"
            >
              <h2 className="text-3xl font-black leading-tight">
                {currentPoll.question}
              </h2>

              <div className="space-y-4">
                {currentPoll.options.map(option => {
                  const percent = hasVoted ? (option.percent || 0) : 0;
                  return (
                    <div key={option.id} className="relative h-16 w-full rounded-xl overflow-hidden bg-card border border-card-border">
                      <AnimatePresence>
                        {hasVoted && (
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${percent}%` }}
                            transition={{ duration: 0.6, ease: "easeOut" }}
                            className="absolute inset-0 bg-primary/20"
                          />
                        )}
                      </AnimatePresence>
                      <button
                        onClick={() => !hasVoted && handleVote(option.id)}
                        disabled={hasVoted || castVote.isPending}
                        className="absolute inset-0 w-full h-full flex items-center justify-between px-6 z-10 transition-colors hover:bg-white/5 disabled:hover:bg-transparent"
                      >
                        <span className="font-bold text-lg">{option.text}</span>
                        {hasVoted && (
                          <motion.span 
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="font-bold text-primary"
                          >
                            {percent}%
                          </motion.span>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
              
              {currentPoll.submittedBy && (
                <div className="text-sm text-muted-foreground font-medium text-center">
                  Submitted by {currentPoll.submittedBy}
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        )}
      </div>

      {polls && polls.length > 0 && (
        <div className="fixed bottom-0 left-0 right-0 p-6 flex gap-4 max-w-[480px] mx-auto bg-gradient-to-t from-background to-transparent pointer-events-none">
          <Button 
            size="lg" 
            variant="secondary" 
            className="flex-1 h-14 rounded-2xl pointer-events-auto"
            disabled={currentIndex === 0}
            onClick={prevPoll}
          >
            PREV
          </Button>
          <Button 
            size="lg" 
            className="flex-1 h-14 rounded-2xl pointer-events-auto"
            disabled={currentIndex === polls.length - 1}
            onClick={nextPoll}
          >
            NEXT
          </Button>
        </div>
      )}
    </div>
  );
}
