import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Bookmark, BookmarkCheck, Copy, Check, BookOpen, Target, Volume2, VolumeX, Download,
} from "lucide-react";
import { saveBookmark } from "@/lib/guide/guideMemory";
import { buildFollowUps } from "@/lib/guide/guideExtras";
import { findMode } from "@/lib/guide/modeMeta";

/** Render the reply as a calm, shareable golden card and download it as PNG. */
function downloadInsightCard(content: string, modeId: string) {
  try {
    const W = 1080;
    const H = 1350;
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, "#0d0b16");
    bg.addColorStop(0.55, "#1a1426");
    bg.addColorStop(1, "#0a0e1a");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    const glow = ctx.createRadialGradient(W * 0.85, H * 0.1, 20, W * 0.85, H * 0.1, 700);
    glow.addColorStop(0, "rgba(245,197,66,0.26)");
    glow.addColorStop(1, "rgba(245,197,66,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, W, H);

    ctx.strokeStyle = "rgba(245,197,66,0.35)";
    ctx.lineWidth = 2;
    ctx.strokeRect(48, 48, W - 96, H - 96);

    ctx.fillStyle = "rgba(245,197,66,0.95)";
    ctx.font = "600 28px Georgia, serif";
    ctx.fillText("CONSCIOUSOS", 90, 130);
    ctx.fillStyle = "rgba(255,255,255,0.55)";
    ctx.font = "24px Georgia, serif";
    ctx.fillText((findMode(modeId)?.label || modeId).toUpperCase(), 90, 172);

    const text = content.replace(/[#*_`>]/g, "").replace(/\r/g, "").trim();
    ctx.fillStyle = "rgba(255,255,255,0.92)";
    ctx.font = "34px Georgia, serif";
    const maxWidth = W - 180;
    const lineHeight = 52;
    const words = text.split(/\s+/);
    let line = "";
    let y = 260;
    for (const w of words) {
      const test = line ? `${line} ${w}` : w;
      if (ctx.measureText(test).width > maxWidth && line) {
        ctx.fillText(line, 90, y);
        line = w;
        y += lineHeight;
        if (y > H - 200) break;
      } else {
        line = test;
      }
    }
    if (line && y <= H - 200) ctx.fillText(line, 90, y);

    ctx.fillStyle = "rgba(255,255,255,0.5)";
    ctx.font = "22px Georgia, serif";
    ctx.fillText("A mirror, not a measure.", 90, H - 110);

    const a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = `consciousos-insight-${Date.now()}.png`;
    a.click();
  } catch {
    /* export is best-effort */
  }
}

function speak(text: string) {
  try {
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text.replace(/[#*_`>]/g, "").slice(0, 900));
    u.rate = 0.95;
    u.pitch = 1;
    window.speechSynthesis.speak(u);
  } catch {
    /* voice is optional */
  }
}

/** Actions under the latest Guide reply: save, copy, voice, journal, practice. */
export default function GuideActionBar({
  content,
  modeId,
}: {
  content: string;
  modeId: string;
}) {
  const navigate = useNavigate();
  const [saved, setSaved] = useState(false);
  const [copied, setCopied] = useState(false);
  const [speaking, setSpeaking] = useState(false);

  const handleSave = () => {
    saveBookmark({ content, modeId });
    setSaved(true);
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard may be blocked */
    }
  };

  const handleSpeak = () => {
    if (speaking) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        /* ignore */
      }
      setSpeaking(false);
      return;
    }
    speak(content);
    setSpeaking(true);
    setTimeout(() => setSpeaking(false), Math.min(20000, content.length * 60));
  };

  const promptSnippet = content.slice(0, 260);

  return (
    <div className="mt-2 flex flex-wrap items-center gap-1.5 px-1">
      <button
        type="button"
        onClick={handleSave}
        aria-label="Save this reply"
        title="Save reply"
        className="inline-flex items-center gap-1 rounded-full border border-border/35 px-2.5 py-1 text-[10.5px] text-muted-foreground transition hover:border-primary/35 hover:text-primary"
      >
        {saved ? <BookmarkCheck className="h-3 w-3 text-primary" /> : <Bookmark className="h-3 w-3" />}
        {saved ? "Saved" : "Save"}
      </button>
      <button
        type="button"
        onClick={handleCopy}
        aria-label="Copy"
        title="Copy"
        className="inline-flex items-center gap-1 rounded-full border border-border/35 px-2.5 py-1 text-[10.5px] text-muted-foreground transition hover:border-primary/35 hover:text-primary"
      >
        {copied ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
        {copied ? "Copied" : "Copy"}
      </button>
      <button
        type="button"
        onClick={handleSpeak}
        aria-label={speaking ? "Stop voice" : "Read aloud"}
        title={speaking ? "Stop voice" : "Read aloud"}
        className="inline-flex items-center gap-1 rounded-full border border-border/35 px-2.5 py-1 text-[10.5px] text-muted-foreground transition hover:border-primary/35 hover:text-primary"
      >
        {speaking ? <VolumeX className="h-3 w-3" /> : <Volume2 className="h-3 w-3" />}
        {speaking ? "Stop" : "Listen"}
      </button>
      <button
        type="button"
        onClick={() => navigate(`/app/journal?prompt=${encodeURIComponent(promptSnippet)}`)}
        className="inline-flex items-center gap-1 rounded-full border border-border/35 px-2.5 py-1 text-[10.5px] text-muted-foreground transition hover:border-primary/35 hover:text-primary"
      >
        <BookOpen className="h-3 w-3" /> Journal this
      </button>
      <button
        type="button"
        onClick={() => navigate("/app/practice")}
        className="inline-flex items-center gap-1 rounded-full border border-border/35 px-2.5 py-1 text-[10.5px] text-muted-foreground transition hover:border-primary/35 hover:text-primary"
      >
        <Target className="h-3 w-3" /> Make it a practice
      </button>
      <button
        type="button"
        onClick={() => downloadInsightCard(content, modeId)}
        className="inline-flex items-center gap-1 rounded-full border border-border/35 px-2.5 py-1 text-[10.5px] text-muted-foreground transition hover:border-primary/35 hover:text-primary"
      >
        <Download className="h-3 w-3" /> Export card
      </button>
    </div>
  );
}

/** Suggested next questions based on the mode and last reply. */
export function GuideFollowUps({
  modeId,
  lastAssistant,
  onPick,
}: {
  modeId: string;
  lastAssistant: string;
  onPick: (text: string) => void;
}) {
  const followUps = buildFollowUps(modeId, lastAssistant);
  if (followUps.length === 0) return null;
  return (
    <div className="mt-2 flex flex-wrap items-center gap-1.5">
      {followUps.map((q) => (
        <button
          key={q}
          type="button"
          onClick={() => onPick(q)}
          className="rounded-full border border-primary/25 bg-primary/[0.05] px-3 py-1 text-[11px] text-foreground/85 transition hover:border-primary/45 hover:bg-primary/10"
        >
          {q}
        </button>
      ))}
    </div>
  );
}
