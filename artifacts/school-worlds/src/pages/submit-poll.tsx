import { useState } from "react";
import { useLocation, useRoute } from "wouter";
import { useSubmitPoll } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowLeft, Plus, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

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
        toast({
          title: "Submitted!",
          description: "Your poll is under review.",
        });
        setLocation(`/worlds/${worldId}`);
      },
      onError: () => {
        toast({
          title: "Error",
          description: "Could not submit poll.",
          variant: "destructive"
        });
      }
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validOptions = options.filter(o => o.trim().length > 0);
    if (question.trim().length < 3) return;
    if (validOptions.length < 2) return;

    const submittedBy = localStorage.getItem("displayName") || "Anonymous";

    submitPoll.mutate({
      worldId,
      data: {
        question: question.trim(),
        options: validOptions,
        submittedBy
      }
    });
  };

  const addOption = () => {
    setOptions([...options, ""]);
  };

  const removeOption = (index: number) => {
    if (options.length <= 2) return;
    setOptions(options.filter((_, i) => i !== index));
  };

  const updateOption = (index: number, val: string) => {
    const newOptions = [...options];
    newOptions[index] = val;
    setOptions(newOptions);
  };

  const validOptionsCount = options.filter(o => o.trim().length > 0).length;
  const isValid = question.trim().length >= 3 && validOptionsCount >= 2;

  return (
    <div className="flex-1 flex flex-col p-6 space-y-6 relative">
      <Button variant="ghost" size="icon" className="absolute top-4 left-4" onClick={() => setLocation(`/worlds/${worldId}`)}>
        <ArrowLeft className="w-5 h-5" />
      </Button>

      <div className="pt-12">
        <h1 className="text-3xl font-black tracking-tight">NEW POLL</h1>
        <p className="text-muted-foreground mt-1">Submit a question for your school.</p>
      </div>

      <form onSubmit={handleSubmit} className="flex-1 flex flex-col space-y-6">
        <div className="space-y-2">
          <label className="text-sm font-bold uppercase tracking-wider text-muted-foreground">Question</label>
          <Input 
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Who is the best teacher?"
            className="h-14 text-lg rounded-xl bg-card border-card-border"
          />
        </div>

        <div className="space-y-4">
          <label className="text-sm font-bold uppercase tracking-wider text-muted-foreground">Options</label>
          {options.map((opt, i) => (
            <div key={i} className="flex gap-2">
              <Input 
                value={opt}
                onChange={(e) => updateOption(i, e.target.value)}
                placeholder={`Option ${i + 1}`}
                className="h-14 text-lg rounded-xl bg-card border-card-border"
              />
              {options.length > 2 && (
                <Button 
                  type="button"
                  variant="destructive" 
                  size="icon" 
                  className="h-14 w-14 shrink-0 rounded-xl"
                  onClick={() => removeOption(i)}
                >
                  <X className="w-5 h-5" />
                </Button>
              )}
            </div>
          ))}
          <Button 
            type="button" 
            variant="outline" 
            className="w-full h-14 rounded-xl border-dashed border-2"
            onClick={addOption}
          >
            <Plus className="w-5 h-5 mr-2" /> ADD OPTION
          </Button>
        </div>

        <Button 
          type="submit" 
          className="w-full h-14 text-lg font-bold rounded-xl mt-auto"
          disabled={!isValid || submitPoll.isPending}
        >
          {submitPoll.isPending ? "SUBMITTING..." : "SUBMIT POLL"}
        </Button>
      </form>
    </div>
  );
}
