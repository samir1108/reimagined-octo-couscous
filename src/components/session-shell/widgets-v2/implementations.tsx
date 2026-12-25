import { useCallback, useEffect, useState } from "react";
import { Button } from "@/design-system";
import { PrimarySeal, TextArea, TextField } from "@/components/session-shell/kit/atoms";
import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { GENERATED } from "./generatedWidgets";
import {
  BreathPacer,
  CounterPad,
  EmotionGrid,
  MeditationClock,
  MultiLine,
  OptionGrid,
  ScaleRow,
  SectionLabel,
  useRecordedVoice,
} from "./primitives";

export type WidgetImpl = (props: WidgetProps) => JSX.Element;

const relationshipOptions = [
  { id: "self", label: "Myself", detail: "The inner voice" },
  { id: "other", label: "One person", detail: "Someone specific" },
  { id: "world", label: "The world", detail: "Something larger" },
];

function SafetyGate({ emit }: WidgetProps) {
  const [checks, setChecks] = useState<Record<string, boolean>>({});
  const items = [
    ["room", "I am somewhere private and safe enough."],
    ["body", "I am not driving and my body is supported."],
    ["support", "I know who I can call if this gets too big."],
    ["crisis", "I am not in an emergency right now."],
  ] as const;
  const ready = checks.room && checks.crisis;
  return (
    <div className="space-y-3">
      <div className="space-y-2">
        {items.map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setChecks((prev) => ({ ...prev, [key]: !prev[key] }))}
            aria-pressed={Boolean(checks[key])}
            className={`flex w-full items-start gap-3 rounded-2xl border px-3 py-2.5 text-left text-sm transition ${
              checks[key] ? "border-primary/45 bg-primary/10 text-foreground" : "border-border/35 text-foreground/80"
            }`}
          >
            <span className={`mt-0.5 grid h-4 w-4 place-items-center rounded border text-[10px] ${checks[key] ? "border-primary/60 text-primary" : "border-border/50"}`}>
              {checks[key] ? "ok" : ""}
            </span>
            {label}
          </button>
        ))}
      </div>
      <div className="flex justify-end">
        <PrimarySeal onClick={() => emit("complete", { checks })} disabled={!ready} label="Enter the sitting" />
      </div>
    </div>
  );
}

function MoodWheel({ emit }: WidgetProps) {
  const [mood, setMood] = useState<string | null>(null);
  const [note, setNote] = useState("");
  return (
    <div className="space-y-3">
      <EmotionGrid value={mood} onChange={setMood} />
      <TextField value={note} onChange={setNote} placeholder="One word about why (optional)" label="Why" />
      <div className="flex justify-end">
        <PrimarySeal onClick={() => emit("complete", { mood, note })} disabled={!mood} label="Name it" />
      </div>
    </div>
  );
}

function IntentionSetter({ emit }: WidgetProps) {
  const [text, setText] = useState("");
  const [minutes, setMinutes] = useState<string | null>("d10");
  return (
    <div className="space-y-3">
      <TextArea value={text} onChange={setText} placeholder="Today I sit to…" minHeight={88} label="Intention" />
      <SectionLabel>How long can this honestly be?</SectionLabel>
      <OptionGrid
        columns={3}
        value={minutes}
        onChange={setMinutes}
        options={[
          { id: "d5", label: "5 min" },
          { id: "d10", label: "10 min" },
          { id: "d20", label: "20 min" },
        ]}
      />
      <div className="flex justify-end">
        <PrimarySeal onClick={() => emit("complete", { intention: text.trim(), minutes })} disabled={!text.trim()} label="Set it" />
      </div>
    </div>
  );
}

function BreathOrb({ emit, def, compact }: WidgetProps) {
  return <BreathPacer seconds={def.seconds} compact={compact} onComplete={() => emit("complete", { seconds: def.seconds })} />;
}

function MeditationTimer({ emit, def, compact }: WidgetProps) {
  const [minutes, setMinutes] = useState<number | null>(null);
  if (minutes === null) {
    return (
      <div className="space-y-3">
        <OptionGrid
          columns={3}
          value={null}
          onChange={(id) => setMinutes(Number(id))}
          options={[
            { id: "5", label: "5 minutes" },
            { id: "10", label: "10 minutes" },
            { id: "15", label: "15 minutes" },
          ]}
        />
        <p className="text-center text-[11px] text-muted-foreground">
          Default is {Math.round(def.seconds / 60)} minutes. Choose what you can keep.
        </p>
      </div>
    );
  }
  return (
    <MeditationClock
      seconds={minutes * 60}
      compact={compact}
      onComplete={() => emit("complete", { minutes })}
    />
  );
}

const BODY_REGIONS = ["crown", "eyes", "jaw", "throat", "chest", "belly", "hands", "legs", "feet"];

function BodyScan({ emit }: WidgetProps) {
  const [index, setIndex] = useState(0);
  const [notes, setNotes] = useState<Record<string, string>>({});
  const region = BODY_REGIONS[index];
  const last = index === BODY_REGIONS.length - 1;
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <SectionLabel>Region {index + 1} of {BODY_REGIONS.length}</SectionLabel>
        <span className="text-[11px] capitalize text-foreground/80">{region}</span>
      </div>
      <div className="h-1 overflow-hidden rounded-full bg-border/30">
        <div className="h-full rounded-full bg-primary/70" style={{ width: `${((index + 1) / BODY_REGIONS.length) * 100}%` }} />
      </div>
      <TextArea
        value={notes[region] ?? ""}
        onChange={(value) => setNotes((prev) => ({ ...prev, [region]: value }))}
        placeholder="Warm, tight, tingling, quiet, or nothing — all valid."
        minHeight={72}
        label={`Sensation in ${region}`}
      />
      <div className="flex items-center justify-between">
        <Button variant="ghost" className="rounded-full text-muted-foreground" onClick={() => setIndex((value) => Math.max(0, value - 1))} disabled={index === 0}>
          Back
        </Button>
        <PrimarySeal
          onClick={() => {
            if (last) emit("complete", { notes });
            else setIndex((value) => value + 1);
          }}
          label={last ? "Finish scan" : "Next region"}
        />
      </div>
    </div>
  );
}

function EmotionWheel({ emit }: WidgetProps) {
  const [emotion, setEmotion] = useState<string | null>(null);
  const [intensity, setIntensity] = useState<number | null>(null);
  return (
    <div className="space-y-3">
      <EmotionGrid value={emotion} onChange={setEmotion} />
      <SectionLabel>How loud is it?</SectionLabel>
      <ScaleRow value={intensity} onChange={setIntensity} low="quiet" high="overwhelming" />
      <div className="flex justify-end">
        <PrimarySeal
          onClick={() => emit("complete", { emotion, intensity })}
          disabled={!emotion || intensity === null}
          label="Let it be named"
        />
      </div>
    </div>
  );
}

function IntensitySlider({ emit }: WidgetProps) {
  const [value, setValue] = useState<number | null>(null);
  return (
    <div className="space-y-3">
      <ScaleRow value={value} onChange={setValue} low="settled" high="flooded" />
      <div className="flex justify-end">
        <PrimarySeal onClick={() => emit("complete", { intensity: value })} disabled={value === null} label="Record" />
      </div>
    </div>
  );
}

function FreeWrite({ emit }: WidgetProps) {
  const [text, setText] = useState("");
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  return (
    <div className="space-y-2">
      <TextArea value={text} onChange={setText} minHeight={160} label="Free write" />
      <div className="flex items-center justify-between">
        <span className="text-[11px] tabular-nums text-muted-foreground">{words} words</span>
        <PrimarySeal onClick={() => emit("complete", { text, words })} disabled={!text.trim()} label="Keep this" />
      </div>
    </div>
  );
}

function PromptWrite({ emit, def }: WidgetProps) {
  const [text, setText] = useState("");
  return (
    <div className="space-y-2">
      <p className="text-sm italic leading-relaxed text-foreground/80">{def.description}</p>
      <TextArea value={text} onChange={setText} minHeight={140} label="Response" />
      <div className="flex justify-end">
        <PrimarySeal onClick={() => emit("complete", { text })} disabled={!text.trim()} label="Seal the answer" />
      </div>
    </div>
  );
}

function VoiceNote({ emit }: WidgetProps) {
  const { recording, seconds, error, start, stop } = useRecordedVoice();
  const [text, setText] = useState("");
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3">
        <Button variant="ghost" onClick={() => (recording ? stop() : void start())} className="rounded-full">
          {recording ? "Stop recording" : "Record a note"}
        </Button>
        <span className="text-[11px] tabular-nums text-muted-foreground">
          {recording ? `${seconds}s` : seconds ? `${seconds}s recorded` : "or write it below"}
        </span>
      </div>
      {error && <p className="text-[11px] text-muted-foreground">{error}</p>}
      <TextArea value={text} onChange={setText} minHeight={96} placeholder="If speaking is not available, write it." label="Written note" />
      <div className="flex justify-end">
        <PrimarySeal
          onClick={() => {
            if (recording) stop();
            emit("complete", { seconds, text });
          }}
          disabled={!text.trim() && seconds === 0}
          label="Keep note"
        />
      </div>
    </div>
  );
}

function SelfInquiry({ emit, def }: WidgetProps) {
  const [text, setText] = useState("");
  const [rounds, setRounds] = useState(0);
  return (
    <div className="space-y-3">
      <p className="font-display text-lg text-foreground">{def.description}</p>
      <TextArea value={text} onChange={setText} minHeight={120} placeholder="Answer honestly, then look again." label="Inquiry" />
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Button variant="ghost" onClick={() => setRounds((value) => value + 1)} className="rounded-full text-muted-foreground">
          Ask again ({rounds})
        </Button>
        <PrimarySeal onClick={() => emit("complete", { text, rounds })} disabled={!text.trim() && rounds === 0} label="Rest the question" />
      </div>
    </div>
  );
}

function JapCounter({ emit }: WidgetProps) {
  return <CounterPad target={108} label="japa" onComplete={(count) => emit("complete", { count })} />;
}

function GratitudeList({ emit }: WidgetProps) {
  const [items, setItems] = useState(["", "", ""]);
  const filled = items.filter((item) => item.trim()).length;
  return (
    <div className="space-y-3">
      <MultiLine items={items} onChange={setItems} placeholders={["Something small", "Someone ordinary", "Something you almost missed"]} />
      <div className="flex justify-end">
        <PrimarySeal onClick={() => emit("complete", { items })} disabled={filled === 0} label="Carry this" />
      </div>
    </div>
  );
}

function MicroAct({ emit }: WidgetProps) {
  const [text, setText] = useState("");
  const [done, setDone] = useState(false);
  return (
    <div className="space-y-3">
      <TextField value={text} onChange={setText} placeholder="The smallest true act, done today" label="Micro act" />
      <Button
        variant={done ? "secondary" : "ghost"}
        onClick={() => setDone((value) => !value)}
        className="rounded-full"
        aria-pressed={done}
      >
        {done ? "Done — witnessed" : "Mark as done"}
      </Button>
      <div className="flex justify-end">
        <PrimarySeal onClick={() => emit("complete", { act: text, done })} disabled={!text.trim()} label="Commit" />
      </div>
    </div>
  );
}

function IfThenPlan({ emit }: WidgetProps) {
  const [when, setWhen] = useState("");
  const [then, setThen] = useState("");
  return (
    <div className="space-y-3">
      <TextField value={when} onChange={setWhen} placeholder="If / when this happens…" label="Obstacle" />
      <TextField value={then} onChange={setThen} placeholder="…then I will do this." label="Response" />
      <div className="flex justify-end">
        <PrimarySeal onClick={() => emit("complete", { when, then })} disabled={!when.trim() || !then.trim()} label="Lock the plan" />
      </div>
    </div>
  );
}

function InsightCard({ emit }: WidgetProps) {
  const [text, setText] = useState("");
  return (
    <div className="space-y-3">
      <TextField value={text} onChange={setText} placeholder="The one line you do not want to lose" label="Insight" />
      <div className="flex justify-end">
        <PrimarySeal onClick={() => emit("complete", { insight: text })} disabled={!text.trim()} label="Seal the insight" />
      </div>
    </div>
  );
}

function SealRitual({ emit }: WidgetProps) {
  const steps = ["Hand on heart", "One slow bow", "Done"];
  const [index, setIndex] = useState(0);
  return (
    <div className="space-y-4 text-center">
      <p className="font-display text-xl text-foreground">{steps[index]}</p>
      <p className="text-sm text-muted-foreground">
        {index === 0 && "Feel the palm meet the chest. Nothing to fix."}
        {index === 1 && "Bow to the part of you that showed up."}
        {index === 2 && "The sitting is complete. Carry one line with you."}
      </p>
      <div className="flex justify-center">
        <PrimarySeal
          onClick={() => {
            if (index === steps.length - 1) emit("complete", { steps: steps.length });
            else setIndex((value) => value + 1);
          }}
          label={index === steps.length - 1 ? "Seal" : "Continue"}
        />
      </div>
    </div>
  );
}

function SessionSummary({ emit, events = [] }: WidgetProps) {
  const steps = new Set(events.filter((event) => event.type === "complete").map((event) => event.widgetId));
  const insights = new Set(
    events
      .filter((event) => event.type === "complete")
      .map((event) => event.payload && typeof event.payload.text === "string" ? event.payload.text : null)
      .filter((value): value is string => Boolean(value)),
  );
  const minutes = events.length
    ? Math.max(1, Math.round(((Math.max(...events.filter((e) => e.type === "complete").map((e) => e.at), events[0].at) - events[0].at) / 1000) / 60))
    : 0;
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-3 gap-2 text-center">
        {[
          ["Steps", String(steps.size)],
          ["Minutes", String(minutes)],
          ["Insights", String(insights.size)],
        ].map(([label, value]) => (
          <div key={label} className="rounded-2xl border border-border/35 px-2 py-3">
            <p className="text-lg tabular-nums text-foreground/90">{value}</p>
            <p className="text-[9px] uppercase tracking-[0.22em] text-muted-foreground">{label}</p>
          </div>
        ))}
      </div>
      {insights.size > 0 && (
        <ul className="space-y-1 rounded-2xl border border-border/35 px-3 py-2 text-[12px] text-muted-foreground">
          {[...insights].slice(0, 3).map((line, index) => (
            <li key={index} className="truncate">{line}</li>
          ))}
        </ul>
      )}
      <p className="text-[11px] leading-relaxed text-muted-foreground">
        {events.length === 0
          ? "A calm empty sitting. Carry the rhythm forward."
          : "The sitting, in plain language. Carry one line out."}
      </p>
      <div className="flex justify-end">
        <PrimarySeal onClick={() => emit("complete", { steps: steps.size, insights: insights.size })} label="Close" />
      </div>
    </div>
  );
}

function MoodDelta({ emit }: WidgetProps) {
  const [before, setBefore] = useState<number | null>(null);
  const [after, setAfter] = useState<number | null>(null);
  return (
    <div className="space-y-3">
      <SectionLabel>Before</SectionLabel>
      <ScaleRow value={before} onChange={setBefore} low="heavy" high="light" />
      <SectionLabel>After</SectionLabel>
      <ScaleRow value={after} onChange={setAfter} low="heavy" high="light" />
      <div className="flex justify-end">
        <PrimarySeal
          onClick={() => emit("complete", { before, after, delta: before !== null && after !== null ? after - before : null })}
          disabled={before === null || after === null}
          label="Record the shift"
        />
      </div>
    </div>
  );
}

function AmbientPicker({ emit }: WidgetProps) {
  const [scene, setScene] = useState<string | null>(null);
  return (
    <div className="space-y-3">
      <OptionGrid
        value={scene}
        onChange={setScene}
        options={[
          { id: "aurora", label: "Aurora Veil" },
          { id: "ocean", label: "Tidal Horizon" },
          { id: "forest", label: "Firefly Grove" },
          { id: "cosmos", label: "Deep Cosmos" },
          { id: "rain", label: "Rain on Glass" },
          { id: "snow", label: "Quiet Snowfall" },
          { id: "zen", label: "Still Water" },
          { id: "lanterns", label: "Lanterns" },
        ]}
        columns={2}
      />
      <div className="flex justify-end">
        <PrimarySeal onClick={() => emit("complete", { scene })} disabled={!scene} label="Set the world" />
      </div>
    </div>
  );
}

function PauseExit({ emit }: WidgetProps) {
  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">Leaving is not failing. The sitting keeps your place.</p>
      <div className="flex flex-wrap gap-2">
        <Button variant="ghost" className="rounded-full" onClick={() => emit("pause", {})}>
          Pause
        </Button>
        <Button variant="ghost" className="rounded-full" onClick={() => emit("response", { resumed: true })}>
          Resume
        </Button>
        <Button variant="ghost" className="rounded-full text-muted-foreground" onClick={() => emit("exit", {})}>
          Exit for now
        </Button>
        <PrimarySeal onClick={() => emit("complete")} label="Stay with it" />
      </div>
    </div>
  );
}

function ShareCard({ emit, def }: WidgetProps) {
  const [text, setText] = useState(def.description);
  const [copied, setCopied] = useState(false);
  return (
    <div className="space-y-3">
      <TextArea value={text} onChange={setText} minHeight={88} label="Private card" />
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Button
          variant="ghost"
          className="rounded-full"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(text);
              setCopied(true);
            } catch {
              setCopied(false);
            }
          }}
        >
          {copied ? "Copied" : "Copy privately"}
        </Button>
        <PrimarySeal onClick={() => emit("complete", { text })} label="Keep card" />
      </div>
    </div>
  );
}

function PracticePrescription({ emit }: WidgetProps) {
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const [picked, setPicked] = useState<string[]>([]);
  const [minutes, setMinutes] = useState<string | null>("10");
  return (
    <div className="space-y-3">
      <SectionLabel>Days</SectionLabel>
      <div className="flex flex-wrap gap-1.5">
        {days.map((day) => (
          <button
            key={day}
            type="button"
            onClick={() => setPicked((prev) => (prev.includes(day) ? prev.filter((item) => item !== day) : [...prev, day]))}
            aria-pressed={picked.includes(day)}
            className={`h-9 min-w-11 rounded-xl border text-xs transition ${
              picked.includes(day) ? "border-primary/50 bg-primary/15 text-primary" : "border-border/35 text-foreground/75"
            }`}
          >
            {day}
          </button>
        ))}
      </div>
      <SectionLabel>Minutes</SectionLabel>
      <OptionGrid
        columns={3}
        value={minutes}
        onChange={setMinutes}
        options={[
          { id: "5", label: "5" },
          { id: "10", label: "10" },
          { id: "20", label: "20" },
        ]}
      />
      <div className="flex justify-end">
        <PrimarySeal
          onClick={() => emit("complete", { days: picked, minutes })}
          disabled={picked.length === 0 || !minutes}
          label="Set the practice"
        />
      </div>
    </div>
  );
}

export const WIDGET_REGISTRY: Record<string, WidgetImpl> = {
  ...GENERATED,
  safety_gate: SafetyGate,
  mood_wheel: MoodWheel,
  intention_setter: IntentionSetter,
  breath_orb: BreathOrb,
  meditation_timer: MeditationTimer,
  body_scan: BodyScan,
  emotion_wheel: EmotionWheel,
  intensity_slider: IntensitySlider,
  free_write: FreeWrite,
  prompt_write: PromptWrite,
  voice_note: VoiceNote,
  self_inquiry: SelfInquiry,
  jap_counter: JapCounter,
  gratitude_list: GratitudeList,
  micro_act: MicroAct,
  if_then_plan: IfThenPlan,
  insight_card: InsightCard,
  seal_ritual: SealRitual,
  session_summary: SessionSummary,
  mood_delta: MoodDelta,
  ambient_picker: AmbientPicker,
  pause_exit: PauseExit,
  share_card: ShareCard,
  practice_prescription: PracticePrescription,
};
