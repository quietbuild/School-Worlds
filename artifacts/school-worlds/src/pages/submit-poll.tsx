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
      onError: () => {
        toast({ title: "Error", description: "Could not submit poll.", variant: "destructive" });
      },
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validOptions = options.filter((o) => o.trim().length > 0);
    if (question.trim().length < 3 || validOptions.length < 2) return;
    submitPoll.mutate({
      worldId,
      data: {
        question: question.trim(),
        options: validOptions,
        submittedBy: localStorage.getItem("displayName") || "Anonymous",
      },
    });
  };

  const addOption = () => setOptions([...options, ""]);
  const removeOption = (i: number) => { if (options.length > 2) setOptions(options.filter((_, idx) => idx !== i)); };
  const updateOption = (i: number, val: string) => { const n = [...options]; n[i] = val; setOptions(n); };

  const isValid = question.trim().length >= 3 && options.filter((o) => o.trim()).length >= 2;

  return (
    <div className="flex-1 flex flex-col min-h-screen relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute -top-32 left-0 w-72 h-72 rounded-full bg-pink-600/20 blur-3xl" />
        <div className="absolute bottom-0 right-0 w-72 h-72 rounded-full bg-purple-600/20 blur-3xl" />
      </div>

      {/* Header */}
      <div className="relative z-10 flex items-center gap-4 p-4 pt-6">
        <button
          onClick={() => setLocation(`/worlds/${worldId}`)}
          className="w-10 h-10 rounded-2xl bg-white/10 flex items-center justify-center active:scale-90"
          data-testid="button-back"
        >
          <ArrowLeft className="w-5 h-5 text-white" />
        </button>
        <div>
          <h1 className="text-2xl font-black text-white">New Poll</h1>
          <p className="text-white/40 text-sm">Admin reviews before it goes live</p>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="relative z-10 flex-1 flex flex-col p-6 gap-6 pb-8">
        {/* Question */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <label className="block text-purple-300 text-xs font-black uppercase tracking-widest mb-2">
            Your Question
          </label>
          <textarea
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Ask your school something..."
            rows={3}
            data-testid="input-question"
            className="w-full rounded-2xl bg-white/8 border-2 border-white/10 text-white text-lg font-semibold p-4 placeholder-white/20 focus:outline-none focus:border-purple-400 transition-colors resize-none"
          />
        </motion.div>

        {/* Options */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="space-y-3">
          <label className="block text-purple-300 text-xs font-black uppercase tracking-widest">
            Options (min 2)
          </label>
          {options.map((opt, i) => (
            <div key={i} className="flex gap-2">
              <div className="flex-1 relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30 font-black text-sm">{i + 1}</span>
                <input
                  value={opt}
                  onChange={(e) => updateOption(i, e.target.value)}
                  placeholder={`Option ${i + 1}`}
                  data-testid={`input-option-${i}`}
                  className="w-full h-14 pl-10 pr-4 rounded-2xl bg-white/8 border-2 border-white/10 text-white font-semibold placeholder-white/20 focus:outline-none focus:border-pink-400 transition-colors"
                />
              </div>
              {options.length > 2 && (
                <button
                  type="button"
                  onClick={() => removeOption(i)}
                  className="w-14 h-14 rounded-2xl bg-red-500/20 text-red-400 flex items-center justify-center active:scale-90 transition-transform"
                >
                  <X className="w-5 h-5" />
                </button>
              )}
            </div>
          ))}
          <button
            type="button"
            onClick={addOption}
            data-testid="button-add-option"
            className="w-full h-12 rounded-2xl border-2 border-dashed border-white/20 text-white/50 font-bold text-sm flex items-center justify-center gap-2 hover:border-purple-400 hover:text-purple-300 transition-colors"
          >
            <Plus className="w-4 h-4" /> Add Option
          </button>
        </motion.div>

        {/* Submit */}
        <button
          type="submit"
          disabled={!isValid || submitPoll.isPending}
          data-testid="button-submit"
          className="mt-auto w-full h-16 rounded-2xl bg-grad-primary text-white font-black text-lg flex items-center justify-center gap-3 glow-purple disabled:opacity-30 disabled:cursor-not-allowed active:scale-95 transition-all"
        >
          <Send className="w-5 h-5" />
          {submitPoll.isPending ? "Submitting..." : "Submit for Review"}
        </button>
      </form>
    </div>
  );
}
