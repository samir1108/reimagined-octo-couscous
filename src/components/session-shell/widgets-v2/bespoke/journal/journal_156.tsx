import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { JournalEntry } from "./JournalEntry";

export function Journal156Widget(props: WidgetProps) {
  return <JournalEntry {...props} title="Sketch 3" detail="no polish needed" />;
}