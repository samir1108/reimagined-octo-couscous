import { useEffect, useRef, useState } from "react";
import { Button } from "@/design-system";
import { PrimarySeal, TextArea } from "@/components/session-shell/kit/atoms";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { clearWidgetDraft } from "@/lib/session-shell/widgets-v2/drafts";
import { useWidgetDraft } from "../../useWidgetDraft";
import { WidgetStage } from "../../kit/WidgetStage";
import { useWidgetSession } from "../../runtime/useWidgetSession";
import { hapticSeal } from "../../kit/feedback";

export function PhotoCaptureWidget({ def, emit }: WidgetProps) {
  const session = useWidgetSession(emit);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [name, setName] = useState<string | null>(null);
  const [caption, setCaption] = useWidgetDraft<string>(def.id, "");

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
    setName(file.name);
  };

  return (
    <WidgetStage
      family={def.family}
      footer={
        <>
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {name ?? "a photo, kept private"}
          </span>
          <PrimarySeal
            onClick={() => {
              hapticSeal();
              clearWidgetDraft(def.id);
              session.complete({ hasImage: Boolean(preview), caption: caption.trim() });
            }}
            disabled={!preview}
            label="Keep the photo"
          />
        </>
      }
    >
      <div className="space-y-3">
        <div className="relative overflow-hidden rounded-3xl border border-border/35 bg-[radial-gradient(ellipse_at_50%_0%,hsl(var(--primary)/0.10),transparent_70%)]">
          {preview ? (
            <img src={preview} alt="Captured preview" className="block max-h-64 w-full object-cover" />
          ) : (
            <div className="grid h-48 place-items-center text-[11px] uppercase tracking-[0.24em] text-muted-foreground/60">
              no photo yet
            </div>
          )}
        </div>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          aria-label="Choose photo"
          onChange={(event) => onPick(event.target.files?.[0] ?? null)}
        />
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="ghost" onClick={() => inputRef.current?.click()} className="rounded-full">
            {preview ? "Choose another" : "Choose a photo"}
          </Button>
          <span className="text-[11px] text-muted-foreground">Stays on this device.</span>
        </div>
        <TextArea
          value={caption}
          onChange={setCaption}
          minHeight={72}
          placeholder="A caption, if it wants one (optional)"
          label="Photo caption"
        />
      </div>
    </WidgetStage>
  );
}
