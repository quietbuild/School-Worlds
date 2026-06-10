import { useState } from "react";
import { useRoute, useLocation } from "wouter";
import {
  useListPolls,
  useGetPoll,
  useCastVote,
  getListPollsQueryKey,
  getGetPollQueryKey,
} from "@workspace/api-client-react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, Plus, ChevronLeft, ChevronRight } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";

export default function WorldPolls() {
  const [, params] = useRoute("/worlds/:worldId");
  const [, setLocation] = useLocation();
  const worldId = params?.worldId || "";
  const queryClient = useQueryClient();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [votedOptionId, setVotedOptionId] = useState<number | null>(null);

  const { data: polls, isLoading: isLoadingPolls } = useListPolls(worldId, {
    query: { queryKey: getListPollsQueryKey(worldId), enabled: !!worldId },
  });

  const currentPollRef = polls?.[currentIndex];

  const { data: currentPoll, isLoading: isLoadingPoll } = useGetPoll(
    worldId,
    currentPollRef?.id || 0,
    {
      query: {
        queryKey: getGetPollQueryKey(worldId, currentPollRef?.id || 0),
        enabled: !!worldId && !!currentPollRef?.id,
      },
    }
  );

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
    castVote.mutate({
      worldId,
      pollId: currentPoll.id,
      data: { optionId, voterName: localStorage.getItem("displayName") || undefined },
    });
  };

  const goNext = () => {
    if (polls && currentIndex < polls.length - 1) {
      setCurrentIndex((c) => c + 1);
      setVotedOptionId(null);
      castVote.reset();
    }
  };

  const goPrev = () => {
    if (currentIndex > 0) {
      setCurrentIndex((c) => c - 1);
      setVotedOptionId(null);
      castVote.reset();
    }
  };

  const optionColors = [
    "from-purple-600 to-pink-600",
    "from-pink-600 to-orange-500",
    "from-cyan-500 to-blue-600",
    "from-amber-500 to-orange-600",
    "from-emerald-500 to-teal-600",
    "from-violet-600 to-purple-600",
  ];

  const isLoading = isLoadingPolls || (!!currentPollRef && isLoadingPoll && !currentPoll);

  return (
    <div className="flex-1 flex flex-col min-h-screen relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute -top-24 -right-24 w-64 h-64 rounded-full bg-purple-600/20 blur-3xl" />
        <div className="absolute -bottom-24 -left-24 w-64 h-64 rounded-full bg-pink-600/20 blur-3xl" />
      </div>

      {/* Header */}
      <div className="relative z-20 flex items-center justify-between p-4 pt-6">
        <button
          onClick={() => setLocation("/worlds")}
          data-testid="button-back"
          className="w-10 h-10 rounded-2xl bg-white/10 flex items-center justify-center active:scale-90 transition-transform"
        >
          <ArrowLeft className="w-5 h-5 text-white" />
        </button>

        <div className="flex items-center gap-2">
          {polls && polls.length > 0 && (
            <span className="px-4 py-1.5 rounded-full bg-white/10 text-white/70 text-sm font-bold">
              {currentIndex + 1} / {polls.length}
            </span>
          )}
        </div>

        <button
          onClick={() => setLocation(`/worlds/${worldId}/submit`)}
          data-testid="button-submit-poll"
          className="w-10 h-10 rounded-2xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center active:scale-90 transition-transform"
        >
          <Plus className="w-5 h-5 text-white" />
        </button>
      </div>

      {/* Content */}
      <div className="relative z-10 flex-1 flex flex-col justify-center px-6 pb-32">
        {isLoading ? (
          <div className="space-y-4">
            <div className="h-24 rounded-3xl bg-white/5 animate-pulse" />
            <div className="h-16 rounded-2xl bg-white/5 animate-pulse" />
            <div className="h-16 rounded-2xl bg-white/5 animate-pulse" />
          </div>
        ) : !polls?.length ? (
          <div className="text-center space-y-6 py-12">
            <div className="w-20 h-20 rounded-3xl bg-white/5 flex items-center justify-center mx-auto">
              <Plus className="w-10 h-10 text-white/30" />
            </div>
            <div>
              <p className="text-white font-bold text-xl">No polls yet</p>
              <p className="text-white/50 mt-1">Be the first to submit one!</p>
            </div>
            <button
              onClick={() => setLocation(`/worlds/${worldId}/submit`)}
              className="px-8 py-4 rounded-2xl bg-grad-primary text-white font-black text-lg glow-purple active:scale-95 transition-transform"
            >
              Submit First Poll
            </button>
          </div>
        ) : !currentPoll ? (
          <div className="h-48 rounded-3xl bg-white/5 animate-pulse" />
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key={currentPoll.id}
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -40 }}
              transition={{ duration: 0.25 }}
              className="space-y-6"
            >
              {/* Question */}
              <div className="space-y-2">
                <p className="text-purple-300 text-sm font-bold uppercase tracking-wider">
                  Question
                </p>
                <h2 className="text-3xl font-black text-white leading-tight">
                  {currentPoll.question}
                </h2>
                {currentPoll.submittedBy && (
                  <p className="text-white/30 text-sm">by {currentPoll.submittedBy}</p>
                )}
              </div>

              {/* Options */}
              <div className="space-y-3">
                {hasVoted && (
                  <p className="text-center text-white/50 text-sm font-semibold">
                    {currentPoll.totalVotes} vote{currentPoll.totalVotes !== 1 ? "s" : ""} total
                  </p>
                )}
                {currentPoll.options.map((option, i) => {
                  const isVoted = votedOptionId === option.id;
                  const grad = optionColors[i % optionColors.length];
                  const pct = hasVoted ? (option.percent ?? 0) : 0;

                  return (
                    <div key={option.id} className="relative">
                      <button
                        onClick={() => handleVote(option.id)}
                        disabled={hasVoted || castVote.isPending}
                        data-testid={`option-${option.id}`}
                        className={`relative w-full h-16 rounded-2xl overflow-hidden text-left transition-all active:scale-98 ${
                          hasVoted ? "cursor-default" : "cursor-pointer hover:scale-[1.01] active:scale-[0.99]"
                        } ${isVoted ? "ring-2 ring-white/60" : ""}`}
                      >
                        {/* Background fill */}
                        <div className="absolute inset-0 bg-white/8" />

                        {/* Animated progress bar */}
                        {hasVoted && (
                          <motion.div
                            className={`absolute inset-y-0 left-0 bg-gradient-to-r ${grad} opacity-70`}
                            initial={{ width: 0 }}
                            animate={{ width: `${pct}%` }}
                            transition={{ duration: 0.7, ease: "easeOut", delay: i * 0.05 }}
                          />
                        )}

                        {/* Text row */}
                        <div className="absolute inset-0 flex items-center justify-between px-5 z-10">
                          <span className="font-bold text-white text-base">{option.text}</span>
                          {hasVoted && (
                            <motion.span
                              initial={{ opacity: 0, scale: 0.8 }}
                              animate={{ opacity: 1, scale: 1 }}
                              transition={{ delay: 0.5 + i * 0.05 }}
                              className="font-black text-white text-lg"
                            >
                              {pct}%
                            </motion.span>
                          )}
                        </div>
                      </button>
                    </div>
                  );
                })}
              </div>

              {!hasVoted && (
                <p className="text-center text-white/30 text-sm">Tap an option to vote</p>
              )}
            </motion.div>
          </AnimatePresence>
        )}
      </div>

      {/* Bottom Nav */}
      {polls && polls.length > 0 && (
        <div className="fixed bottom-0 inset-x-0 max-w-[480px] mx-auto p-4 pb-6">
          <div className="flex gap-3">
            <button
              onClick={goPrev}
              disabled={currentIndex === 0}
              data-testid="button-prev"
              className="flex-1 h-16 rounded-2xl bg-white/10 text-white font-black flex items-center justify-center gap-2 disabled:opacity-30 active:scale-95 transition-all"
            >
              <ChevronLeft className="w-5 h-5" /> PREV
            </button>
            <button
              onClick={goNext}
              disabled={currentIndex === polls.length - 1}
              data-testid="button-next"
              className="flex-2 flex-grow h-16 rounded-2xl bg-grad-primary text-white font-black flex items-center justify-center gap-2 disabled:opacity-30 active:scale-95 transition-all glow-purple"
            >
              NEXT <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
