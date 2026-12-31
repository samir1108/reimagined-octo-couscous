import { useEffect, useRef, useState } from "react";
import { Button } from "@/design-system";
import { PrimarySeal, TextArea } from "@/components/session-shell/kit/atoms";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal } from "../../kit/feedback";

export function VideoSelfieWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [note, setNote] = useWidgetDraft<string>(def.id, "");

  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  const onPick = (file: File | null) => {
    if (!file) return;
    setPreview((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return URL.createObjectURL(file);
    });
  };

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {preview ? "recorded" : "a private selfie"}
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ hasVideo: Boolean(preview), note: note.trim() });
            }}
            disabled={!preview}
            label="Keep the message"
          />
        </>
      }
    >
      <div className="space-y-3">
        <div className="relative overflow-hidden rounded-3xl border border-border/35 bg-black/30">
          {preview ? (
            <video src={preview} controls playsInline className="block max-h-72 w-full" aria-label="Video preview" />
          ) : (
            <div className="grid h-52 place-items-center text-[11px] uppercase tracking-[0.24em] text-muted-foreground/60">
              no recording yet
            </div>
          )}
        </div>
        <input
          ref={inputRef}
          type="file"
          accept="video/*"
          capture="user"
          className="hidden"
          aria-label="Choose video"
          onChange={(event) => onPick(event.target.files?.[0] ?? null)}
        />
        <Button variant="ghost" onClick={() => inputRef.current?.click()} className="rounded-full">
          {preview ? "Choose another" : "Record or choose a video"}
        </Button>
        <TextArea
          value={note}
          onChange={setNote}
          minHeight={64}
          placeholder="A note for later (optional)"
          label="Video note"
        />
      </div>
    </WidgetStage>
  );
}
