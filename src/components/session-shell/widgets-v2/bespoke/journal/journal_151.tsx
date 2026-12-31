import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { JournalEntry } from "./JournalEntry";

export function Journal151Widget(props: WidgetProps) {
  return <JournalEntry {...props} title="Record 3" detail="just the next sentence" />;
}