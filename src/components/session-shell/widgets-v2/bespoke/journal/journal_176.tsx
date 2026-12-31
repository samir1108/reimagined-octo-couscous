import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { JournalEntry } from "./JournalEntry";

export function Journal176Widget(props: WidgetProps) {
  return <JournalEntry {...props} title="Sketch 4" detail="leave nothing out" />;
}