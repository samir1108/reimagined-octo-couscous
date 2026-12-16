/**
 * DialogueVideoWidget — a video-call sitting with the guide (new engine).
 *
 * Camera presence (front camera, soft ring) plus a short guided exchange:
 * the guide asks, the reader answers aloud or in text, one turn at a time.
 * Camera is optional and politely declined-able — presence without video is
 * a complete sitting. Completion is the engine's own: the exchange reaches
 * its closing line.
 */
import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Video, VideoOff, Loader2 } from "lucide-react";
import { Button } from "@/design-system";

interface Props {
  prompt?: string;
  /** Guide turns: each is asked, then the reader answers before the next. */
  turns?: string[];
  onComplete: (payload: Record<string, unknown>) => void;
}

const DEFAULT_TURNS = [
  "How is the body arriving right now — one sentence.",
  "What has today been asking of you?",
  "What would make the next hour lighter?",
];

export function DialogueVideoWidget({ prompt, turns, onComplete }: Props) {
  const questions = turns && turns.length > 0 ? turns : DEFAULT_TURNS;
  const [cameraOn, setCameraOn] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [turnIdx, setTurnIdx] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);
  const [draft, setDraft] = useState("");
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const startedRef = useRef(Date.now());

  useEffect(
    () => () => {
      streamRef.current?.getTracks().forEach((t) => t.stop());
    },
    [],
  );

  async function enableCamera() {
    setCameraError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: 480 },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => {});
      }
      setCameraOn(true);
    } catch {
      setCameraError("Camera is off. Presence without video is a complete sitting.");
    }
  }

  function stopCamera() {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setCameraOn(false);
  }

  function answer(text: string) {
    const next = [...answers, text.trim() || "(silent)"];
    setAnswers(next);
    setDraft("");
    if (next.length >= questions.length) {
      onComplete({
        turns: questions.length,
        answers: next,
        cameraOn,
        durationSec: Math.round((Date.now() - startedRef.current) / 1000),
      });
    } else {
      setTurnIdx(next.length);
    }
  }

  const finished = answers.length >= questions.length;

  return (
    <div className="w-full space-y-4">
      {prompt && turnIdx === 0 && !finished && (
        <p className="text-sm text-muted-foreground font-body leading-relaxed text-center px-2">{prompt}</p>
      )}

      {/* Presence stage */}
      <div className="relative mx-auto aspect-video w-full max-w-md overflow-hidden rounded-3xl border border-border/30 bg-[radial-gradient(ellipse_at_center,#0d1017_0%,#07090e_75%)]">
        <video
          ref={videoRef}
          muted
          playsInline
          className={`h-full w-full object-cover transition-opacity duration-500 ${cameraOn ? "opacity-80" : "opacity-0"}`}
        />
        {!cameraOn && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
            <motion.div
              className="h-20 w-20 rounded-full border border-primary/40"
              animate={{ scale: [1, 1.08, 1], opacity: [0.6, 1, 0.6] }}
              transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
            />
            {cameraError ? (
              <p className="px-6 text-center text-[0.7rem] text-muted-foreground font-body">{cameraError}</p>
            ) : (
              <p className="text-[0.7rem] text-muted-foreground font-body">Camera is optional. Presence is not.</p>
            )}
          </div>
        )}
        {cameraOn && (
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-black/50 px-2.5 py-1 text-[10px] font-display text-emerald-200">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" /> presence on
            </span>
          </div>
        )}
      </div>

      {!cameraOn && !finished && (
        <div className="flex justify-center">
          <button
            type="button"
            onClick={() => void enableCamera()}
            className="inline-flex items-center gap-1.5 rounded-full border border-border/40 bg-card/50 px-3.5 py-2 text-xs font-display text-foreground/85 transition-colors hover:border-primary/40"
          >
            <Video className="h-3.5 w-3.5" /> Turn camera on
          </button>
        </div>
      )}

      {/* Exchange */}
      {!finished && (
        <div className="space-y-3">
          <div className="rounded-2xl border border-primary/25 bg-primary/[0.07] px-4 py-3">
            <p className="text-[0.58rem] uppercase tracking-[0.2em] text-primary/80 font-display">Guide</p>
            <p className="mt-1 text-sm font-body leading-relaxed text-foreground/90">
              {questions[turnIdx]}
            </p>
          </div>
          <div className="flex items-end gap-2">
            <textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              rows={2}
              autoFocus
              aria-label="Answer the guide"
              placeholder="Answer aloud, or write one line…"
              className="min-h-11 flex-1 resize-none rounded-2xl border border-border/30 bg-muted/20 px-3.5 py-2.5 text-sm font-body text-foreground placeholder:text-muted-foreground/55 focus:border-primary/40 focus:outline-none"
            />
            <span className="w-11 shrink-0" aria-hidden />
          </div>
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={cameraOn ? stopCamera : () => void enableCamera()}
              className="inline-flex items-center gap-1.5 text-[11px] font-display text-muted-foreground/70 transition-colors hover:text-foreground"
            >
              {cameraOn ? <VideoOff className="h-3.5 w-3.5" /> : <Video className="h-3.5 w-3.5" />}
              {cameraOn ? "Camera off" : "Camera on"}
            </button>
            <button
              type="button"
              onClick={() => answer(draft)}
              disabled={!draft.trim()}
              className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-xs font-display font-semibold text-primary-foreground transition-opacity hover:opacity-90 disabled:opacity-40"
            >
              {turnIdx === questions.length - 1 ? "Close the call" : "Answer"} →
            </button>
          </div>
        </div>
      )}

      {finished && (
        <div className="flex flex-col items-center gap-2 py-6">
          <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" aria-hidden />
          <p className="text-xs text-muted-foreground font-body">Closing the call…</p>
        </div>
      )}
    </div>
  );
}
