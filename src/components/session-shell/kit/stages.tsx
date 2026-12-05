"use client";
/**
 * The four new mechanics, on the same visual language as the kit.
 *
 * Each stage is self-contained: it owns its interaction, reports readiness, and
 * returns a plain payload. Voice falls back to typing when speech is absent.
 */
import { useEffect, useRef, useState } from "react";
import { Button } from "@/design-system";
import { cn } from "@/lib/utils";
import { TextArea } from "./atoms";

interface StageBase {
  prompt: string;
  onReady: (ready: boolean) => void;
  onValue: (value: unknown) => void;
}

/* ── Voice ─────────────────────────────────────────────────────────────── */

type SpeechRecognitionLike = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  start: () => void;
  stop: () => void;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
};

export function VoiceStage({ prompt, placeholder = "Speak, or write what you would say.", onReady, onValue }: StageBase & { placeholder?: string }) {
  const [text, setText] = useState("");
  const [listening, setListening] = useState(false);
  const [supported, setSupported] = useState(false);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  useEffect(() => {
    const Ctor =
      (window as unknown as { SpeechRecognition?: new () => SpeechRecognitionLike }).SpeechRecognition ??
      (window as unknown as { webkitSpeechRecognition?: new () => SpeechRecognitionLike }).webkitSpeechRecognition;
    setSupported(Boolean(Ctor));
  }, []);

  useEffect(() => {
    const ready = text.trim().length > 0;
    onReady(ready);
    onValue(text.trim());
  }, [text, onReady, onValue]);

  function toggle() {
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }
    const Ctor =
      (window as unknown as { SpeechRecognition?: new () => SpeechRecognitionLike }).SpeechRecognition ??
      (window as unknown as { webkitSpeechRecognition?: new () => SpeechRecognitionLike }).webkitSpeechRecognition;
    if (!Ctor) return;
    const recognition = new Ctor();
    recognition.lang = "en-US";
    recognition.interimResults = true;
    recognition.continuous = true;
    recognition.onresult = (event) => {
      let transcript = "";
      for (let i = 0; i < event.results.length; i += 1) {
        transcript += event.results[i]?.[0]?.transcript ?? "";
      }
      setText(transcript);
    };
    recognition.onerror = () => setListening(false);
    recognition.onend = () => setListening(false);
    recognitionRef.current = recognition;
    recognition.start();
    setListening(true);
  }

  return (
    <div className="space-y-3" data-stage="voice">
      <p className="text-sm font-medium leading-relaxed">{prompt}</p>
      {supported && (
        <Button
          variant={listening ? "default" : "ghost"}
          size="sm"
          onClick={toggle}
          aria-pressed={listening}
          className="rounded-full"
        >
          {listening ? "Stop listening" : "Speak it"}
        </Button>
      )}
      <TextArea value={text} onChange={setText} placeholder={placeholder} label={prompt} />
    </div>
  );
}

/* ── Draw ──────────────────────────────────────────────────────────────── */

export function DrawStage({ prompt, onReady, onValue }: StageBase) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawingRef = useRef(false);
  const strokesRef = useRef(0);
  const [strokes, setStrokes] = useState(0);
  const [note, setNote] = useState("");
  const [described, setDescribed] = useState(false);

  // Keyboard alternative: drawing is never the only way to answer.
  useEffect(() => {
    if (!described) return;
    const ready = note.trim().length > 0;
    onReady(ready);
    onValue({ strokes, note: note.trim() });
  }, [described, note, strokes, onReady, onValue]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.lineWidth = 2;
    ctx.lineCap = "round";
    ctx.strokeStyle = "currentColor";
  }, []);

  function pos(event: React.PointerEvent<HTMLCanvasElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * event.currentTarget.width,
      y: ((event.clientY - rect.top) / rect.height) * event.currentTarget.height,
    };
  }

  function start(event: React.PointerEvent<HTMLCanvasElement>) {
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    drawingRef.current = true;
    const { x, y } = pos(event);
    ctx.beginPath();
    ctx.moveTo(x, y);
    event.currentTarget.setPointerCapture?.(event.pointerId);
  }

  function move(event: React.PointerEvent<HTMLCanvasElement>) {
    if (!drawingRef.current) return;
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    const { x, y } = pos(event);
    ctx.lineTo(x, y);
    ctx.stroke();
  }

  function end() {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    strokesRef.current += 1;
    setStrokes(strokesRef.current);
    const dataUrl = canvasRef.current?.toDataURL("image/png") ?? "";
    onReady(true);
    onValue({ strokes: strokesRef.current, dataUrl });
  }

  function clear() {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    strokesRef.current = 0;
    setStrokes(0);
    onReady(false);
    onValue({ strokes: 0, dataUrl: "" });
  }

  return (
    <div className="space-y-3" data-stage="draw">
      <p className="text-sm font-medium leading-relaxed">{prompt}</p>
      <canvas
        ref={canvasRef}
        width={640}
        height={320}
        role="img"
        aria-label={prompt}
        onPointerDown={start}
        onPointerMove={move}
        onPointerUp={end}
        onPointerCancel={end}
        className="h-40 w-full touch-none rounded-2xl border border-border/40 bg-background/40 text-primary"
      />
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[10px] uppercase tracking-[0.24em] text-muted-foreground/60" aria-live="polite">strokes · {strokes}</span>
        <button
          type="button"
          onClick={() => setDescribed((value) => !value)}
          aria-pressed={described}
          className="rounded-full border border-border/35 px-3 py-1 text-[11px] text-muted-foreground transition hover:text-foreground"
        >
          {described ? "Use the canvas" : "Describe it instead"}
        </button>
        <Button variant="ghost" size="sm" onClick={clear} className="rounded-full text-muted-foreground">
          Clear
        </Button>
      </div>
      {described && (
        <TextArea
          value={note}
          onChange={setNote}
          minHeight={100}
          label="Describe where it lives"
          placeholder="Words are a complete answer. Name the place, weight, or edge."
        />
      )}
    </div>
  );
}

/* ── Constellation ─────────────────────────────────────────────────────── */

const ORBITS = ["near", "orbit", "far"] as const;
export type Orbit = (typeof ORBITS)[number];

export function ConstellationStage({ prompt, people, onReady, onValue }: StageBase & { people: string[] }) {
  const [placement, setPlacement] = useState<Record<string, Orbit>>({});

  useEffect(() => {
    const placed = Object.keys(placement).length;
    onReady(placed > 0);
    onValue(placement);
  }, [placement, onReady, onValue]);

  return (
    <div className="space-y-3" data-stage="constellation">
      <p className="text-sm font-medium leading-relaxed">{prompt}</p>
      <ul className="space-y-2">
        {people.map((person) => (
          <li key={person} className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border/30 bg-background/30 px-3 py-2">
            <span className="truncate text-sm text-foreground/85">{person}</span>
            <div className="flex gap-1">
              {ORBITS.map((orbit) => (
                <button
                  key={orbit}
                  type="button"
                  aria-pressed={placement[person] === orbit}
                  onClick={() => setPlacement((prev) => ({ ...prev, [person]: orbit }))}
                  className={cn(
                    "rounded-full border px-2.5 py-1 text-[11px] capitalize transition",
                    placement[person] === orbit
                      ? "border-primary/50 bg-primary/15 text-primary"
                      : "border-border/35 text-muted-foreground hover:text-foreground",
                  )}
                >
                  {orbit}
                </button>
              ))}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ── Timeline ──────────────────────────────────────────────────────────── */

export function TimelineStage({ prompt, days = 7, labels, onReady, onValue }: StageBase & { days?: number; labels?: string[] }) {
  const [values, setValues] = useState<Record<number, number>>({});

  useEffect(() => {
    const rated = Object.keys(values).length;
    onReady(rated > 0);
    onValue(values);
  }, [values, onReady, onValue]);

  return (
    <div className="space-y-3" data-stage="timeline">
      <p className="text-sm font-medium leading-relaxed">{prompt}</p>
      <div className="space-y-2">
        {Array.from({ length: days }).map((_, index) => (
          <div key={index} className="flex items-center justify-between gap-3">
            <span className="text-[11px] uppercase tracking-[0.18em] text-muted-foreground/70">
              {labels?.[index] ?? `day ${index + 1}`}
            </span>
            <div className="flex gap-1" role="group" aria-label={labels?.[index] ?? `day ${index + 1}`}>
              {[1, 2, 3, 4, 5].map((level) => (
                <button
                  key={level}
                  type="button"
                  aria-pressed={values[index] === level}
                  aria-label={`${labels?.[index] ?? `day ${index + 1}`} · ${level} of 5`}
                  onClick={() => setValues((prev) => ({ ...prev, [index]: level }))}
                  className={cn(
                    "h-7 w-7 rounded-full border text-[10px] tabular-nums transition",
                    values[index] === level
                      ? "border-primary/50 bg-primary/20 text-primary"
                      : "border-border/35 text-muted-foreground hover:text-foreground",
                  )}
                >
                  {level}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}