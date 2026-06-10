import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import {
  useListPendingPolls,
  useApprovePoll,
  useRejectPoll,
  useResetPollVotes,
  useGetSettings,
  useUpdateSettings,
  useTransferOwnership,
  useListOwnershipLogs,
  useGetWorldStats,
  getListPendingPollsQueryKey,
  getGetSettingsQueryKey,
  getListOwnershipLogsQueryKey,
  getGetWorldStatsQueryKey,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { motion, AnimatePresence } from "framer-motion";
import {
  Check, X, RotateCcw, LogOut, Clock, Settings,
  Globe, Shield, ChevronDown, ChevronUp, Eye, EyeOff,
} from "lucide-react";

type Tab = "pending" | "settings" | "worlds";

export default function AdminDashboard() {
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [tab, setTab] = useState<Tab>("pending");
  const [session, setSession] = useState<{ name: string; role: string } | null>(null);
  const [expandedPoll, setExpandedPoll] = useState<number | null>(null);

  // Ownership transfer state
  const [showTransfer, setShowTransfer] = useState(false);
  const [transferData, setTransferData] = useState({
    currentPassword: "",
    newOwnerName: "",
    newOwnerPassword: "",
    signature: "",
  });
  const [showTransferPw, setShowTransferPw] = useState(false);

  useEffect(() => {
    const raw = localStorage.getItem("adminSession");
    if (!raw) { setLocation("/admin"); return; }
    try { setSession(JSON.parse(raw)); } catch { setLocation("/admin"); }
  }, [setLocation]);

  const { data: pendingPolls, isLoading: loadingPending } = useListPendingPolls({
    query: { queryKey: getListPendingPollsQueryKey() },
  });
  const { data: settings } = useGetSettings({ query: { queryKey: getGetSettingsQueryKey() } });
  const { data: ownershipLogs } = useListOwnershipLogs({ query: { queryKey: getListOwnershipLogsQueryKey() } });
  const { data: fmtStats } = useGetWorldStats("FMT", { query: { queryKey: getGetWorldStatsQueryKey("FMT") } });
  const { data: htStats } = useGetWorldStats("HolyTrinity", { query: { queryKey: getGetWorldStatsQueryKey("HolyTrinity") } });

  const approvePoll = useApprovePoll({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListPendingPollsQueryKey() });
        toast({ title: "Approved!", description: "Poll is now live." });
      },
    },
  });
  const rejectPoll = useRejectPoll({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListPendingPollsQueryKey() });
        toast({ title: "Rejected", description: "Poll removed." });
      },
    },
  });
  const resetVotes = useResetPollVotes({
    mutation: {
      onSuccess: () => toast({ title: "Votes reset", description: "All votes cleared." }),
    },
  });
  const updateSettings = useUpdateSettings({
    mutation: {
      onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetSettingsQueryKey() }),
    },
  });
  const transferOwnership = useTransferOwnership({
    mutation: {
      onSuccess: (data) => {
        queryClient.invalidateQueries({ queryKey: getListOwnershipLogsQueryKey() });
        queryClient.invalidateQueries({ queryKey: getGetSettingsQueryKey() });
        localStorage.removeItem("adminSession");
        toast({ title: "Ownership transferred!", description: `${data.newOwnerName} is now the owner.` });
        setLocation("/admin");
      },
      onError: () => toast({ title: "Failed", description: "Wrong password or invalid data.", variant: "destructive" }),
    },
  });

  const handleLogout = () => {
    localStorage.removeItem("adminSession");
    setLocation("/");
  };

  const handleTransfer = (e: React.FormEvent) => {
    e.preventDefault();
    if (transferData.signature !== transferData.newOwnerName) {
      toast({ title: "Signature mismatch", description: "Signature must match the new owner name exactly.", variant: "destructive" });
      return;
    }
    transferOwnership.mutate({ data: transferData });
  };

  const tabs: { id: Tab; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: "pending", label: "Pending", icon: <Clock className="w-4 h-4" />, badge: pendingPolls?.length },
    { id: "worlds", label: "Worlds", icon: <Globe className="w-4 h-4" /> },
    { id: "settings", label: "Settings", icon: <Settings className="w-4 h-4" /> },
  ];

  return (
    <div className="flex-1 flex flex-col min-h-screen relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute -top-32 -right-32 w-96 h-96 rounded-full bg-purple-700/15 blur-3xl" />
        <div className="absolute bottom-0 -left-20 w-72 h-72 rounded-full bg-pink-700/15 blur-3xl" />
      </div>

      {/* Header */}
      <div className="relative z-20 px-5 pt-6 pb-4">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-emerald-400 text-xs font-bold uppercase tracking-wider">
                {session?.role === "owner" ? "Owner" : "Admin"}
              </span>
            </div>
            <h1 className="text-2xl font-black text-white">
              Welcome, {session?.name}
            </h1>
          </div>
          <button
            onClick={handleLogout}
            data-testid="button-logout"
            className="flex items-center gap-2 px-4 py-2 rounded-2xl bg-white/8 text-white/60 text-sm font-bold hover:bg-white/12 transition-colors active:scale-95"
          >
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="relative z-20 px-5 pb-4">
        <div className="flex gap-2 p-1 rounded-2xl bg-white/6">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              data-testid={`tab-${t.id}`}
              className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-sm font-bold transition-all ${
                tab === t.id
                  ? "bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg"
                  : "text-white/40 hover:text-white/60"
              }`}
            >
              {t.icon}
              {t.label}
              {t.badge != null && t.badge > 0 && (
                <span className="ml-1 px-1.5 py-0.5 rounded-full bg-pink-500 text-white text-xs font-black min-w-[18px] text-center">
                  {t.badge}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      <div className="relative z-10 flex-1 px-5 pb-8 overflow-y-auto">
        <AnimatePresence mode="wait">
          {/* ---- PENDING TAB ---- */}
          {tab === "pending" && (
            <motion.div key="pending" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-3">
              {loadingPending ? (
                Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="h-24 rounded-2xl bg-white/5 animate-pulse" />
                ))
              ) : pendingPolls?.length === 0 ? (
                <div className="py-16 text-center">
                  <div className="w-16 h-16 rounded-3xl bg-white/5 flex items-center justify-center mx-auto mb-4">
                    <Check className="w-8 h-8 text-emerald-400" />
                  </div>
                  <p className="text-white font-bold text-lg">All clear!</p>
                  <p className="text-white/40 text-sm mt-1">No pending polls to review.</p>
                </div>
              ) : (
                pendingPolls?.map((poll) => (
                  <div key={poll.id} className="rounded-2xl bg-white/6 border border-white/8 overflow-hidden">
                    {/* Poll header */}
                    <button
                      className="w-full p-4 text-left flex items-start justify-between gap-3"
                      onClick={() => setExpandedPoll(expandedPoll === poll.id ? null : poll.id)}
                      data-testid={`poll-expand-${poll.id}`}
                    >
                      <div className="flex-1 min-w-0">
                        <p className="text-white font-bold text-base leading-snug">{poll.question}</p>
                        <p className="text-white/30 text-xs mt-1">
                          by {poll.submittedBy || "Anonymous"} · {poll.options?.length ?? 0} options
                        </p>
                      </div>
                      {expandedPoll === poll.id
                        ? <ChevronUp className="w-4 h-4 text-white/30 flex-shrink-0 mt-1" />
                        : <ChevronDown className="w-4 h-4 text-white/30 flex-shrink-0 mt-1" />}
                    </button>

                    {/* Options (expanded) */}
                    <AnimatePresence>
                      {expandedPoll === poll.id && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="overflow-hidden"
                        >
                          <div className="px-4 pb-3 space-y-1">
                            {poll.options?.map((opt, i) => (
                              <div key={opt.id} className="flex items-center gap-2 text-sm text-white/60">
                                <span className="w-5 h-5 rounded-full bg-white/10 flex items-center justify-center text-xs font-bold text-white/40">{i + 1}</span>
                                {opt.text}
                              </div>
                            ))}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {/* Action buttons */}
                    <div className="flex gap-2 p-3 pt-0">
                      <button
                        onClick={() => rejectPoll.mutate({ pollId: poll.id })}
                        disabled={rejectPoll.isPending || approvePoll.isPending}
                        data-testid={`button-reject-${poll.id}`}
                        className="flex-1 h-11 rounded-xl bg-red-500/15 text-red-400 font-bold text-sm flex items-center justify-center gap-2 hover:bg-red-500/25 transition-colors active:scale-95 disabled:opacity-40"
                      >
                        <X className="w-4 h-4" /> Reject
                      </button>
                      <button
                        onClick={() => approvePoll.mutate({ pollId: poll.id })}
                        disabled={rejectPoll.isPending || approvePoll.isPending}
                        data-testid={`button-approve-${poll.id}`}
                        className="flex-1 h-11 rounded-xl bg-emerald-500/15 text-emerald-400 font-bold text-sm flex items-center justify-center gap-2 hover:bg-emerald-500/25 transition-colors active:scale-95 disabled:opacity-40"
                      >
                        <Check className="w-4 h-4" /> Approve
                      </button>
                    </div>
                  </div>
                ))
              )}
            </motion.div>
          )}

          {/* ---- WORLDS TAB ---- */}
          {tab === "worlds" && (
            <motion.div key="worlds" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-4">
              {[
                { label: "Father Michael Troy", id: "FMT", stats: fmtStats, color: "from-purple-500 to-pink-500" },
                { label: "Holy Trinity", id: "HolyTrinity", stats: htStats, color: "from-cyan-500 to-blue-600" },
              ].map(({ label, id, stats, color }) => (
                <div key={id} className="rounded-2xl bg-white/6 border border-white/8 overflow-hidden">
                  <div className={`h-1 bg-gradient-to-r ${color}`} />
                  <div className="p-5">
                    <h3 className="font-black text-white text-lg">{label}</h3>
                    <div className="grid grid-cols-3 gap-3 mt-4">
                      {[
                        { label: "Live Polls", value: stats?.totalPolls ?? "—" },
                        { label: "Total Votes", value: stats?.totalVotes ?? "—" },
                        { label: "Pending", value: stats?.pendingPolls ?? "—" },
                      ].map(({ label: statLabel, value }) => (
                        <div key={statLabel} className="text-center p-3 rounded-xl bg-white/5">
                          <p className="text-2xl font-black text-white">{value}</p>
                          <p className="text-white/40 text-xs mt-1">{statLabel}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}

              {/* Reset votes section */}
              <div className="rounded-2xl bg-white/6 border border-white/8 p-5 space-y-3">
                <div className="flex items-center gap-2">
                  <RotateCcw className="w-4 h-4 text-orange-400" />
                  <h3 className="font-bold text-white">Reset Votes</h3>
                </div>
                <p className="text-white/40 text-sm">Enter a poll ID to reset all its votes to zero.</p>
                <ResetVotesForm onReset={(pollId) => resetVotes.mutate({ pollId })} isPending={resetVotes.isPending} />
              </div>
            </motion.div>
          )}

          {/* ---- SETTINGS TAB ---- */}
          {tab === "settings" && (
            <motion.div key="settings" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="space-y-4">
              {/* Copyright toggle */}
              <div className="rounded-2xl bg-white/6 border border-white/8 p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-bold text-white">Copyright Footer</h3>
                    <p className="text-white/40 text-sm mt-0.5">
                      "© Vrishab Varun. All rights reserved."
                    </p>
                  </div>
                  <button
                    onClick={() => updateSettings.mutate({ data: { showCopyright: !settings?.showCopyright } })}
                    disabled={updateSettings.isPending || !settings}
                    data-testid="toggle-copyright"
                    className={`relative w-14 h-7 rounded-full transition-colors duration-300 ${
                      settings?.showCopyright ? "bg-purple-500" : "bg-white/15"
                    }`}
                  >
                    <div className={`absolute top-0.5 w-6 h-6 rounded-full bg-white shadow-md transition-transform duration-300 ${
                      settings?.showCopyright ? "translate-x-7" : "translate-x-0.5"
                    }`} />
                  </button>
                </div>
                <p className="text-white/25 text-xs mt-3">
                  Currently: {settings?.showCopyright ? "Visible" : "Hidden"}
                </p>
              </div>

              {/* Owner info */}
              <div className="rounded-2xl bg-white/6 border border-white/8 p-5">
                <div className="flex items-center gap-2 mb-3">
                  <Shield className="w-4 h-4 text-yellow-400" />
                  <h3 className="font-bold text-white">Current Owner</h3>
                </div>
                <p className="text-xl font-black text-white">{settings?.ownerName || "—"}</p>
              </div>

              {/* Ownership transfer */}
              {session?.role === "owner" && (
                <div className="rounded-2xl bg-white/6 border border-white/8 overflow-hidden">
                  <button
                    className="w-full p-5 flex items-center justify-between"
                    onClick={() => setShowTransfer(!showTransfer)}
                    data-testid="toggle-transfer"
                  >
                    <div className="flex items-center gap-2">
                      <Shield className="w-4 h-4 text-red-400" />
                      <span className="font-bold text-red-400">Transfer Ownership</span>
                    </div>
                    {showTransfer ? <ChevronUp className="w-4 h-4 text-white/30" /> : <ChevronDown className="w-4 h-4 text-white/30" />}
                  </button>

                  <AnimatePresence>
                    {showTransfer && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        className="overflow-hidden"
                      >
                        <form onSubmit={handleTransfer} className="px-5 pb-5 space-y-3">
                          <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/20">
                            <p className="text-red-400 text-xs font-bold">
                              This is permanent and irreversible. The new owner will have full control.
                            </p>
                          </div>
                          {[
                            { key: "currentPassword", label: "Your Current Password", type: "password" },
                            { key: "newOwnerName", label: "New Owner Name", type: "text" },
                            { key: "newOwnerPassword", label: "New Owner Password", type: "password" },
                            { key: "signature", label: `Type "${transferData.newOwnerName || "new owner name"}" to confirm`, type: "text" },
                          ].map(({ key, label, type }) => (
                            <div key={key}>
                              <label className="block text-white/40 text-xs mb-1">{label}</label>
                              <div className="relative">
                                <input
                                  type={(key === "currentPassword" || key === "newOwnerPassword") && !showTransferPw ? "password" : "text"}
                                  value={transferData[key as keyof typeof transferData]}
                                  onChange={(e) => setTransferData({ ...transferData, [key]: e.target.value })}
                                  data-testid={`transfer-${key}`}
                                  className="w-full h-12 rounded-xl bg-white/8 border border-white/10 text-white text-sm font-semibold px-4 focus:outline-none focus:border-purple-400 transition-colors"
                                  required
                                />
                                {(key === "currentPassword" || key === "newOwnerPassword") && (
                                  <button type="button" onClick={() => setShowTransferPw(!showTransferPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30">
                                    {showTransferPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                  </button>
                                )}
                              </div>
                            </div>
                          ))}
                          <button
                            type="submit"
                            disabled={transferOwnership.isPending}
                            data-testid="button-confirm-transfer"
                            className="w-full h-12 rounded-xl bg-red-500 text-white font-black text-sm active:scale-95 transition-all disabled:opacity-40"
                          >
                            {transferOwnership.isPending ? "Transferring..." : "Confirm Transfer (Irreversible)"}
                          </button>
                        </form>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )}

              {/* Transfer history */}
              {ownershipLogs && ownershipLogs.length > 0 && (
                <div className="rounded-2xl bg-white/6 border border-white/8 p-5">
                  <h3 className="font-bold text-white mb-3">Transfer History</h3>
                  <div className="space-y-2">
                    {ownershipLogs.map((log) => (
                      <div key={log.id} className="p-3 rounded-xl bg-white/5 text-xs">
                        <p className="text-white font-semibold">{log.oldOwnerName} → {log.newOwnerName}</p>
                        <p className="text-white/30 mt-0.5">{new Date(log.transferredAt).toLocaleString()} · signed: "{log.signature}"</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

function ResetVotesForm({ onReset, isPending }: { onReset: (id: number) => void; isPending: boolean }) {
  const [pollId, setPollId] = useState("");
  return (
    <div className="flex gap-2">
      <input
        type="number"
        placeholder="Poll ID"
        value={pollId}
        onChange={(e) => setPollId(e.target.value)}
        data-testid="input-reset-poll-id"
        className="flex-1 h-11 rounded-xl bg-white/8 border border-white/10 text-white text-sm font-bold px-4 focus:outline-none focus:border-orange-400 transition-colors"
      />
      <button
        disabled={!pollId || isPending}
        onClick={() => { onReset(parseInt(pollId)); setPollId(""); }}
        data-testid="button-reset-votes"
        className="h-11 px-4 rounded-xl bg-orange-500/20 text-orange-400 font-bold text-sm flex items-center gap-2 hover:bg-orange-500/30 transition-colors active:scale-95 disabled:opacity-40"
      >
        <RotateCcw className="w-4 h-4" /> Reset
      </button>
    </div>
  );
}
