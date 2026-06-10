import { useState } from "react";
import { useLocation, useRoute } from "wouter";
import { useSubmitPoll } from "@workspace/api-client-react";
import { ArrowLeft, Plus, X, Send } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";

export default function SubmitPoll() {
  const [, params] = useRoute("/worlds/:worldId/submit");
  const [, setLocation] = useLocation();
  const worldId = params?.worldId || "";
  const { toast } = useToast();
  const [question, setQuestion] = useState("");
  const [options, setOptions] = useState(["", ""]);

  const submitPoll = useSubmitPoll({
    mutation: {
      onSuccess: () => {
        toast({ title: "Submitted!", description: "Your poll is under review by the admin." });
        setLocation(`/worlds/${worldId}`);
      },
      onError: () => toast({ title: "Error", description: "Could not submit poll.", variant: "destructive" }),
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const valid = options.filter(o => o.trim().length > 0);
    if (question.trim().length < 3 || valid.length < 2) return;
    submitPoll.mutate({ worldId, data: { question: question.trim(), options: valid, submittedBy: localStorage.getItem("displayName") || "Anonymous" } });
  };

  const addOption = () => setOptions([...options, ""]);
  const removeOption = (i: number) => { if (options.length > 2) setOptions(options.filter((_, idx) => idx !== i)); };
  const updateOption = (i: number, val: string) => { const n = [...options]; n[i] = val; setOptions(n); };
  const isValid = question.trim().length >= 3 && options.filter(o => o.trim()).length >= 2;

  return (
    <div className="flex-1 flex flex-col min-h-screen">
      {/* Header */}
      <div className="flex items-center gap-4 p-4 pt-6">
        <button onClick={() => setLocation(`/worlds/${worldId}`)} data-testid="button-back"
          className="w-11 h-11 rounded-2xl glass flex items-center justify-center active:scale-90">
          <ArrowLeft className="w-5 h-5 text-white" />
        </button>
        <div>
          <h1 className="text-2xl font-black text-white">New Poll</h1>
          <p className="text-white/35 text-sm">Admin reviews before it goes live</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="flex-1 flex flex-col p-5 gap-5 pb-8">
        {/* Question */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <label className="block text-fuchsia-400 text-xs font-black uppercase tracking-widest mb-2">Your Question</label>
          <textarea
            value={question}
            onChange={e => setQuestion(e.target.value)}
            placeholder="Ask your school something..."
            rows={3}
            data-testid="input-question"
            className="w-full rounded-2xl glass-strong text-white text-base font-semibold p-4 placeholder-white/20 focus:outline-none focus:ring-2 focus:ring-fuchsia-500/50 transition-all resize-none"
          />
        </motion.div>

        {/* Options */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.18 }} className="space-y-3">
          <label className="block text-fuchsia-400 text-xs font-black uppercase tracking-widest">Options (min 2)</label>
          {options.map((opt, i) => (
            <div key={i} className="flex gap-2">
              <div className="flex-1 relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-white/25 font-black text-sm">{i + 1}</span>
                <input
                  value={opt}
                  onChange={e => updateOption(i, e.target.value)}
                  placeholder={`Option ${i + 1}`}
                  data-testid={`input-option-${i}`}
                  className="w-full h-14 pl-10 pr-4 rounded-2xl glass-strong text-white font-semibold placeholder-white/20 focus:outline-none focus:ring-2 focus:ring-pink-500/50 transition-all"
                />
              </div>
              {options.length > 2 && (
                <button type="button" onClick={() => removeOption(i)}
                  className="w-14 h-14 rounded-2xl bg-red-500/15 text-red-400 flex items-center justify-center active:scale-90">
                  <X className="w-5 h-5" />
                </button>
              )}
            </div>
          ))}
          <button type="button" onClick={addOption} data-testid="button-add-option"
            className="w-full h-12 rounded-2xl border-2 border-dashed border-white/15 text-white/40 font-bold text-sm flex items-center justify-center gap-2 hover:border-fuchsia-500/50 hover:text-fuchsia-400 transition-colors">
            <Plus className="w-4 h-4" /> Add Option
          </button>
        </motion.div>

        <button type="submit" disabled={!isValid || submitPoll.isPending} data-testid="button-submit"
          className="mt-auto w-full h-16 rounded-2xl bg-grad-primary text-white font-black text-lg flex items-center justify-center gap-3 glow-purple disabled:opacity-30 disabled:cursor-not-allowed active:scale-95 transition-all">
          <Send className="w-5 h-5" />
          {submitPoll.isPending ? "Submitting..." : "Submit for Review"}
        </button>
      </form>
    </div>
  );
}
