"use client";

import { useCallback, useEffect, useId, useRef, useState, type FormEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { LoaderCircle, Sparkles, Square, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  fetchRecommendations,
  RecommendationCancelled,
  RecommendationRequestError,
} from "./api";
import { FinderOutcome, type FinderPhase } from "./FinderOutcome";

const maxLength = 300;
const minLength = 2;
const minimumMessage = "Describe what you need in at least 2 characters.";
const genericMessage = "Could not get AI recommendations. Please try again.";

function phaseKey(phase: FinderPhase) {
  return phase.kind + ":" + (phase.kind === "idle" ? "" : phase.query) + (phase.kind === "done" ? ":" + phase.data.mode : "");
}

export function AiFinder() {
  const titleId = useId();
  const helpId = useId();
  const errorId = useId();
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const abortRef = useRef<AbortController | null>(null);
  const seqRef = useRef(0);
  const reduced = useReducedMotion() ?? false;

  const [text, setText] = useState("");
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [phase, setPhase] = useState<FinderPhase>({ kind: "idle" });

  const loading = phase.kind === "loading";
  const hasOutcome = phase.kind !== "idle";

  // Leaving the page aborts any in-flight request.
  useEffect(() => () => {
    abortRef.current?.abort();
  }, []);

  const run = useCallback(async (query: string) => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    const seq = ++seqRef.current;

    setFieldError(null);
    setPhase({ kind: "loading", query });

    try {
      const data = await fetchRecommendations(query, controller.signal);
      if (seq !== seqRef.current) return;
      setPhase({ kind: "done", query, data });
    } catch (error) {
      if (seq !== seqRef.current) return;
      if (error instanceof RecommendationCancelled) return;
      const failure = error instanceof RecommendationRequestError
        ? error
        : new RecommendationRequestError("REQUEST_FAILED", genericMessage);
      if (failure.code === "INVALID_QUERY") {
        setFieldError(failure.message);
        setPhase({ kind: "idle" });
        inputRef.current?.focus();
        return;
      }
      setPhase({ kind: "error", query, message: failure.message, code: failure.code });
    } finally {
      if (abortRef.current === controller) abortRef.current = null;
    }
  }, []);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const query = text.trim();
    if (query.length < minLength) {
      setFieldError(minimumMessage);
      inputRef.current?.focus();
      return;
    }
    void run(query);
  }

  function stop() {
    abortRef.current?.abort();
    abortRef.current = null;
    seqRef.current += 1;
    setPhase(previous => previous.kind === "loading" ? { kind: "stopped", query: previous.query } : previous);
  }

  function clear() {
    abortRef.current?.abort();
    abortRef.current = null;
    seqRef.current += 1;
    setFieldError(null);
    setPhase({ kind: "idle" });
  }

  function edit() {
    inputRef.current?.focus();
    inputRef.current?.select();
  }

  function retry(query: string) {
    void run(query);
  }

  return (
    <section
      aria-labelledby={titleId}
      className="relative mx-[var(--space)] mt-[var(--space)] overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-[0_6px_22px_#18151a08]"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(110%_100%_at_0%_0%,#fff1f2_0%,transparent_50%)]"
      />
      <div className="relative p-4 sm:p-5">
        <div className="flex items-start gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-[#d91c22] to-[#7f1017] text-white shadow-[0_6px_16px_rgba(217,28,34,0.28)]">
            <Sparkles className="size-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <h3
              id={titleId}
              className="flex flex-wrap items-center gap-2 text-base font-bold tracking-tight text-zinc-950 sm:text-lg"
            >
              Ask Nexora
              <span className="rounded-full bg-red-50 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-[0.08em] text-[#b21220]">
                AI finder
              </span>
            </h3>
            <p className="mt-0.5 text-sm text-zinc-600">
              Describe what you need in your own words and get ranked products with reasons.
            </p>
          </div>
        </div>

        <form
          onSubmit={submit}
          noValidate
          role="search"
          aria-label="AI product finder"
          className="mt-4 border-t border-zinc-100 pt-4"
        >
          <label htmlFor={inputId} className="sr-only">
            Describe what you need
          </label>
          <div
            className={cn(
              "group flex min-h-12 items-center gap-2.5 rounded-2xl border bg-white px-3.5 shadow-[inset_0_1px_2px_rgba(0,0,0,0.03)] transition-[border-color,box-shadow] duration-200",
              fieldError
                ? "border-[#d91c22]/70 shadow-[0_0_0_4px_rgba(217,28,34,0.10)]"
                : "border-zinc-200 focus-within:border-[#d91c22]/45 focus-within:shadow-[0_0_0_4px_rgba(217,28,34,0.12)]",
            )}
          >
            <span
              aria-hidden="true"
              className="grid size-8 shrink-0 place-items-center rounded-lg bg-red-50 text-[#b21220] transition-colors duration-200 group-focus-within:bg-[#d91c22] group-focus-within:text-white"
            >
              <Sparkles className="size-4" />
            </span>
            <input
              ref={inputRef}
              id={inputId}
              name="query"
              type="text"
              role="searchbox"
              inputMode="search"
              value={text}
              onChange={event => {
                setText(event.target.value);
                if (fieldError) setFieldError(null);
              }}
              maxLength={maxLength}
              placeholder="e.g. a lightweight video cutter for my YouTube shorts under 500 taka"
              autoComplete="off"
              enterKeyHint="search"
              aria-invalid={fieldError ? true : undefined}
              aria-describedby={fieldError ? errorId + " " + helpId : helpId}
              className="h-12 w-full min-w-0 appearance-none bg-transparent text-base text-zinc-950 outline-none placeholder:text-zinc-500 focus:outline-none focus-visible:outline-none"
              style={{ outline: "none" }}
            />
            {text.length > 0 && (
              <span aria-hidden="true" className="shrink-0 text-xs tabular-nums text-zinc-500">
                {text.length}/{maxLength}
              </span>
            )}
          </div>
          {fieldError && (
            <p id={errorId} role="alert" className="mt-1.5 text-sm font-medium text-[#a5101b]">
              {fieldError}
            </p>
          )}

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <Button
              type="submit"
              disabled={loading}
              className="min-h-12 rounded-2xl bg-gradient-to-r from-[#d91c22] to-[#a3121a] px-5 shadow-[0_6px_16px_rgba(217,28,34,0.22)] hover:from-[#bc151d] hover:to-[#8f1017]"
            >
              {loading
                ? <LoaderCircle className="animate-spin" aria-hidden="true" />
                : <Sparkles aria-hidden="true" />}
              {loading ? "Finding matches…" : "Find with AI"}
            </Button>
            {loading && (
              <Button type="button" variant="secondary" onClick={stop} className="min-h-12 rounded-2xl px-4">
                <Square className="size-3.5 fill-current" aria-hidden="true" /> Stop
              </Button>
            )}
            {hasOutcome && !loading && (
              <Button
                type="button"
                variant="ghost"
                onClick={clear}
                className="min-h-12 rounded-2xl px-4 text-zinc-700 hover:bg-zinc-100 hover:text-zinc-950"
              >
                <X aria-hidden="true" /> Clear
              </Button>
            )}
            <p
              id={helpId}
              className="w-full text-xs leading-relaxed text-zinc-500 sm:ml-auto sm:w-auto sm:max-w-sm sm:text-right"
            >
              Your request goes to Google Gemini to rank catalog products. Please don’t include personal information.
            </p>
          </div>
        </form>

        <div className={hasOutcome ? "mt-4" : undefined}>
          <AnimatePresence mode="wait" initial={false}>
            {phase.kind !== "idle" && (
              <motion.div
                key={phaseKey(phase)}
                initial={reduced ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduced ? undefined : { opacity: 0, y: -6 }}
                transition={{ duration: 0.2, ease: "easeOut" }}
              >
                <FinderOutcome phase={phase} reduced={reduced} onRetry={retry} onEdit={edit} />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
