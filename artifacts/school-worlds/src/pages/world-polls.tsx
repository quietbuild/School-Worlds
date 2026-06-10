import { useState } from "react";
import { useRoute, useLocation } from "wouter";
import {
  useListPolls, useGetPoll, useCastVote,
  getListPollsQueryKey, getGetPollQueryKey,
} from "@workspace/api-client-react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Plus, ChevronLeft, ChevronRight, Shield } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";

export default function WorldPolls() {
  const [, params] = useRoute("/worlds/:worldId");
  const [, setLocation] = useLocation();
  const worldId = params?.worldId || "";
  const queryClient = useQueryClient();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [votedOptionId, setVotedOptionId] = useState<number | null>(null);

  const adminSession = (() => {
    try { return JSON.parse(localStorage.getItem("adminSession") || "null"); } catch { return null; }
  })();
  const isAdmin = !!adminSession;

  const { data: polls, isLoading: isLoadingPolls } = useListPolls(worldId, {
    query: { queryKey: getListPollsQueryKey(worldId), enabled: !!worldId },
  });

  const currentPollRef = polls?.[currentIndex];
  const { data: currentPoll, isLoading: isLoadingPoll } = useGetPoll(worldId, currentPollRef?.id || 0, {
    query: { queryKey: getGetPollQueryKey(worldId, currentPollRef?.id || 0), enabled: !!worldId && !!currentPollRef?.id },
  });

  const castVote = useCastVote({
    mutation: {
      onSuccess: (data, variables) => {
        queryClient.setQueryData(getGetPollQueryKey(worldId, variables.pollId), data);
      },
    },
  });

  const hasVoted = votedOptionId !== null;

  const handleVote = (optionId: number) => {
    if (hasVoted || !currentPoll) return;
    setVotedOptionId(optionId);
    castVote.mutate({ worldId, pollId: currentPoll.id, data: { optionId, voterName: localStorage.getItem("displayName") || undefined } });
  };

  const goNext = () => {
    if (polls && currentIndex < polls.length - 1) { setCurrentIndex(c => c + 1); setVotedOptionId(null); castVote.reset(); }
  };
  const goPrev = () => {
    if (currentIndex > 0) { setCurrentIndex(c => c - 1); setVotedOptionId(null); castVote.reset(); }
  };

  const optionGrads = [
    "from-fuchsia-600 to-pink-500",
    "from-pink-500 to-orange-500",
    "from-cyan-500 to-blue-600",
    "from-amber-500 to-orange-600",
    "from-emerald-500 to-teal-500",
    "from-violet-600 to-purple-500",
  ];

  const isLoading = isLoadingPolls || (!!currentPollRef && isLoadingPoll && !currentPoll);

  return (
    <div className="flex-1 flex flex-col min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between p-4 pt-6">
        <button onClick={() => setLocation("/worlds")} data-testid="button-back"
          className="w-11 h-11 rounded-2xl glass flex items-center justify-center active:scale-90">
          <ArrowLeft className="w-5 h-5 text-white" />
        </button>

        <div className="flex items-center gap-2">
          {polls && polls.length > 0 && (
            <span className="px-4 py-2 rounded-full glass text-white/60 text-sm font-bold">
              {currentIndex + 1} / {polls.length}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {isAdmin && (
            <button onClick={() => setLocation("/admin/dashboard")} data-testid="button-admin-quick"
              className="w-11 h-11 rounded-2xl bg-yellow-500/20 border border-yellow-500/30 flex items-center justify-center active:scale-90">
              <Shield className="w-5 h-5 text-yellow-400" />
            </button>
          )}
          <button onClick={() => setLocation(`/worlds/${worldId}/submit`)} data-testid="button-submit-poll"
            className="w-11 h-11 rounded-2xl bg-grad-primary flex items-center justify-center active:scale-90 glow-purple">
            <Plus className="w-5 h-5 text-white" />
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 flex flex-col justify-center px-5 pb-32">
        {isLoading ? (
          <div className="space-y-4">
            <div className="h-28 rounded-3xl glass shimmer" />
            <div className="h-16 rounded-2xl glass shimmer" />
            <div className="h-16 rounded-2xl glass shimmer" />
          </div>
        ) : !polls?.length ? (
          <div className="text-center space-y-6 py-12">
            <div className="w-20 h-20 rounded-3xl glass mx-auto flex items-center justify-center">
              <Plus className="w-10 h-10 text-white/30" />
            </div>
            <div>
              <p className="text-white font-black text-2xl">No polls yet</p>
              <p className="text-white/40 mt-1">Be the first to submit one!</p>
            </div>
            <button onClick={() => setLocation(`/worlds/${worldId}/submit`)}
              className="px-8 py-4 rounded-2xl bg-grad-primary text-white font-black text-lg glow-purple active:scale-95">
              Submit First Poll
            </button>
          </div>
        ) : !currentPoll ? (
          <div className="h-48 rounded-3xl glass shimmer" />
        ) : (
          <AnimatePresence mode="wait">
            <motion.div key={currentPoll.id}
              initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -40 }}
              transition={{ duration: 0.22 }} className="space-y-6">
              {/* Question */}
              <div className="space-y-2">
                <p className="text-fuchsia-400 text-xs font-black uppercase tracking-widest">Question</p>
                <h2 className="text-3xl font-black text-white leading-tight">{currentPoll.question}</h2>
                {currentPoll.submittedBy && <p className="text-white/25 text-xs">by {currentPoll.submittedBy}</p>}
              </div>

              {/* Options */}
              <div className="space-y-3">
                {hasVoted && (
                  <p className="text-center text-white/40 text-sm font-semibold">
                    {currentPoll.totalVotes} vote{currentPoll.totalVotes !== 1 ? "s" : ""} total
                  </p>
                )}
                {currentPoll.options.map((option, i) => {
                  const isVoted = votedOptionId === option.id;
                  const pct = hasVoted ? (option.percent ?? 0) : 0;
                  return (
                    <button key={option.id} onClick={() => handleVote(option.id)}
                      disabled={hasVoted || castVote.isPending}
                      data-testid={`option-${option.id}`}
                      className={`relative w-full h-16 rounded-2xl overflow-hidden text-left transition-all ${
                        hasVoted ? "cursor-default" : "cursor-pointer hover:scale-[1.01] active:scale-[0.99]"
                      } ${isVoted ? "ring-2 ring-white/50" : ""}`}
                    >
                      <div className="absolute inset-0 glass" />
                      {hasVoted && (
                        <motion.div
                          className={`absolute inset-y-0 left-0 bg-gradient-to-r ${optionGrads[i % optionGrads.length]} opacity-75`}
                          initial={{ width: 0 }}
                          animate={{ width: `${pct}%` }}
                          transition={{ duration: 0.7, ease: "easeOut", delay: i * 0.06 }}
                        />
                      )}
                      <div className="absolute inset-0 flex items-center justify-between px-5 z-10">
                        <span className="font-bold text-white text-base">{option.text}</span>
                        {hasVoted && (
                          <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.55 + i * 0.06 }}
                            className="font-black text-white text-lg">{pct}%</motion.span>
                        )}
                      </div>
                    </button>
                  );
                })}
                {!hasVoted && <p className="text-center text-white/25 text-sm">Tap an option to vote</p>}
              </div>
            </motion.div>
          </AnimatePresence>
        )}
      </div>

      {/* Bottom nav */}
      {polls && polls.length > 0 && (
        <div className="fixed bottom-0 inset-x-0 max-w-[480px] mx-auto p-4 pb-6"
          style={{ background: "linear-gradient(to top, rgba(26,5,51,0.95) 0%, transparent 100%)" }}>
          <div className="flex gap-3">
            <button onClick={goPrev} disabled={currentIndex === 0} data-testid="button-prev"
              className="flex-1 h-16 rounded-2xl glass text-white font-black flex items-center justify-center gap-2 disabled:opacity-25 active:scale-95 transition-all">
              <ChevronLeft className="w-5 h-5" /> PREV
            </button>
            <button onClick={goNext} disabled={currentIndex === polls.length - 1} data-testid="button-next"
              className="flex-[2] h-16 rounded-2xl bg-grad-primary text-white font-black flex items-center justify-center gap-2 disabled:opacity-25 active:scale-95 glow-purple transition-all">
              NEXT <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
