import { useState } from "react";
import { Play, Loader2, CheckCircle2, XCircle, TerminalSquare, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { runCode } from "@/lib/adapters/sandbox";
import { cn } from "@/components/ui/utils";

export function CodingQuestion({ question, value, onChange, disabled }) {
  const code = value ?? question.starterCode ?? "";
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState(null);

  async function handleRun() {
    setRunning(true);
    setResult(null);
    try {
      const res = await runCode({
        language: question.language || "python",
        source: code,
        tests: question.tests || [],
      });
      setResult(res);
    } finally {
      setRunning(false);
    }
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <Badge variant="secondary" className="font-mono">
          {question.language || "python"}
        </Badge>
        <Button size="sm" variant="outline" onClick={handleRun} disabled={disabled || running}>
          {running ? <Loader2 className="size-4 animate-spin" /> : <Play className="size-4" />}
          Run sample tests
        </Button>
      </div>

      <div className="overflow-hidden rounded-lg border border-border bg-sidebar">
        <div className="flex items-center gap-2 border-b border-sidebar-border px-3 py-2 text-xs text-sidebar-foreground/70">
          <TerminalSquare className="size-3.5" /> solution.{extFor(question.language)}
        </div>
        <textarea
          value={code}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
          spellCheck={false}
          rows={12}
          className="w-full resize-y bg-transparent px-4 py-3 font-mono text-sm text-white outline-none placeholder:text-white/30"
          placeholder="Write your solution here…"
        />
      </div>

      {result && (
        <div className="rounded-lg border border-border">
          {result.simulated && (
            <div className="flex items-center gap-2 border-b border-border bg-warning-soft px-3 py-2 text-xs text-warning">
              <AlertTriangle className="size-3.5" />
              Sandbox not configured - results are simulated. Real execution is wired via the sandbox adapter.
            </div>
          )}
          <div className="flex items-center justify-between px-3 py-2 text-sm">
            <span className="font-medium">Test results</span>
            <span className="tabular-nums text-muted-foreground">{result.passed}/{result.total} passed</span>
          </div>
          <ul className="divide-y divide-border">
            {result.cases.map((c, i) => (
              <li key={i} className="flex items-center gap-2 px-3 py-2 text-sm">
                {c.passed ? (
                  <CheckCircle2 className="size-4 text-success" />
                ) : (
                  <XCircle className="size-4 text-destructive" />
                )}
                <span className={cn(!c.passed && "text-muted-foreground")}>{c.name}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function extFor(language) {
  return { python: "py", javascript: "js", java: "java", cpp: "cpp", c: "c" }[language] || "txt";
}
