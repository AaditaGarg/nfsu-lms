import { CheckCircle2, XCircle, Upload, Sparkles, Flag } from "lucide-react";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { CodingQuestion } from "./CodingQuestion";
import { QTYPE, TYPE_LABEL } from "./questionTypes";
import { cn } from "@/components/ui/utils";

/**
 * The single, uniform question component used everywhere in the LMS.
 *
 * @param {object}   question
 * @param {number}   index      1-based number
 * @param {*}        value      current answer
 * @param {Function} onChange   (answer) => void
 * @param {"practice"|"exam"|"review"} mode
 * @param {object}   result     { correct, awarded, max, correctOptionIds } shown in review
 */
export function QuestionRenderer({ question, index, value, onChange, mode = "exam", result, disabled, onFlag, flagged }) {
  const reviewing = mode === "review" && result;

  return (
    <div className="rounded-lg border border-border bg-card">
      <div className="flex items-start justify-between gap-4 border-b border-border px-5 py-3">
        <div className="flex items-center gap-2.5">
          <span className="flex size-7 shrink-0 items-center justify-center rounded-md bg-secondary text-sm font-semibold text-secondary-foreground tabular-nums">
            {index}
          </span>
          <Badge variant="outline">{TYPE_LABEL[question.type]}</Badge>
          {reviewing && (
            <Badge variant={result.correct ? "success" : result.awarded > 0 ? "warning" : "destructive"}>
              {result.objective === false ? "Pending grading" : `${result.awarded}/${result.max}`}
            </Badge>
          )}
        </div>
        <div className="flex items-center gap-3">
          {onFlag && (
            <button
              onClick={onFlag}
              className={cn("inline-flex items-center gap-1 text-xs", flagged ? "text-gold" : "text-muted-foreground hover:text-foreground")}
            >
              <Flag className={cn("size-3.5", flagged && "fill-gold")} /> {flagged ? "Flagged" : "Flag"}
            </button>
          )}
          <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
            {question.marks ?? 1} {question.marks === 1 ? "mark" : "marks"}
          </span>
        </div>
      </div>

      <div className="p-5">
        <p className="text-[15px] leading-relaxed text-foreground">{question.prompt}</p>

        <div className="mt-4">
          {renderBody({ question, value, onChange, mode, result, reviewing, disabled })}
        </div>

        {reviewing && question.explanation && (
          <div className="mt-4 rounded-md bg-muted p-3 text-sm">
            <p className="mb-1 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              <Sparkles className="size-3.5" /> Explanation
            </p>
            <p className="text-muted-foreground">{question.explanation}</p>
          </div>
        )}
        {reviewing && result.objective === false && result.rationale && (
          <div className="mt-4 rounded-md bg-info-soft p-3 text-sm text-info">
            <p className="mb-1 text-xs font-semibold uppercase tracking-wider">Examiner feedback</p>
            <p>{result.rationale}</p>
          </div>
        )}
      </div>
    </div>
  );
}

function renderBody({ question, value, onChange, mode, result, reviewing, disabled }) {
  switch (question.type) {
    case QTYPE.MCQ:
    case QTYPE.TRUE_FALSE:
      return (
        <RadioGroup value={value ?? ""} onValueChange={onChange} disabled={disabled || reviewing}>
          {question.options.map((opt) => (
            <Option
              key={opt.id}
              as="radio"
              id={`${question.id}-${opt.id}`}
              label={opt.text}
              selected={value === opt.id}
              state={optionState(reviewing, result, opt.id, value)}
              control={<RadioGroupItem value={opt.id} id={`${question.id}-${opt.id}`} />}
            />
          ))}
        </RadioGroup>
      );

    case QTYPE.MSQ: {
      const arr = Array.isArray(value) ? value : [];
      const toggle = (id) => onChange(arr.includes(id) ? arr.filter((x) => x !== id) : [...arr, id]);
      return (
        <div className="grid gap-2">
          {question.options.map((opt) => (
            <Option
              key={opt.id}
              label={opt.text}
              selected={arr.includes(opt.id)}
              state={optionState(reviewing, result, opt.id, arr)}
              control={
                <Checkbox
                  checked={arr.includes(opt.id)}
                  onCheckedChange={() => toggle(opt.id)}
                  disabled={disabled || reviewing}
                />
              }
              onClick={() => !disabled && !reviewing && toggle(opt.id)}
            />
          ))}
        </div>
      );
    }

    case QTYPE.FILL:
      return (
        <Input
          value={value ?? ""}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled || reviewing}
          placeholder="Type your answer"
          className="max-w-md"
          aria-invalid={reviewing && !result.correct}
        />
      );

    case QTYPE.WRITTEN:
      return (
        <>
          <Textarea
            value={value ?? ""}
            onChange={(e) => onChange(e.target.value)}
            disabled={disabled || reviewing}
            rows={7}
            placeholder="Compose your answer. It will be graded against the rubric."
          />
          <p className="mt-1.5 text-xs text-muted-foreground">Graded automatically against a rubric and model answer.</p>
        </>
      );

    case QTYPE.UPLOAD:
      return <UploadBody question={question} value={value} onChange={onChange} disabled={disabled || reviewing} />;

    case QTYPE.CODING:
      return <CodingQuestion question={question} value={value} onChange={onChange} disabled={disabled || reviewing} />;

    default:
      return <p className="text-sm text-destructive">Unsupported question type.</p>;
  }
}

function optionState(reviewing, result, optId, value) {
  if (!reviewing) return null;
  const correctIds = result?.correctOptionIds || [];
  const isCorrect = correctIds.includes(optId);
  const isSelected = Array.isArray(value) ? value.includes(optId) : value === optId;
  if (isCorrect) return "correct";
  if (isSelected && !isCorrect) return "wrong";
  return null;
}

function Option({ label, control, state, onClick }) {
  return (
    <label
      onClick={onClick}
      className={cn(
        "flex cursor-pointer items-center gap-3 rounded-md border px-3.5 py-2.5 text-sm transition-colors",
        state === "correct" && "border-success/40 bg-success-soft",
        state === "wrong" && "border-destructive/40 bg-destructive-soft",
        !state && "border-border hover:bg-accent",
      )}
    >
      {control}
      <span className="flex-1">{label}</span>
      {state === "correct" && <CheckCircle2 className="size-4 text-success" />}
      {state === "wrong" && <XCircle className="size-4 text-destructive" />}
    </label>
  );
}

function UploadBody({ value, onChange, disabled }) {
  return (
    <label
      className={cn(
        "flex cursor-pointer flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed border-border px-6 py-8 text-center transition-colors hover:border-primary/40",
        disabled && "pointer-events-none opacity-60",
      )}
    >
      <Upload className="size-6 text-muted-foreground" />
      <span className="text-sm font-medium">{value?.name || "Click to upload your work"}</span>
      <span className="text-xs text-muted-foreground">PDF, images, code or a zip - up to 50MB</span>
      <input
        type="file"
        className="sr-only"
        disabled={disabled}
        onChange={(e) => onChange(e.target.files?.[0] ? { name: e.target.files[0].name, size: e.target.files[0].size } : null)}
      />
    </label>
  );
}
