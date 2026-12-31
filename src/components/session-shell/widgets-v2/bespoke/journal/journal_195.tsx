import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { JournalEntry } from "./JournalEntry";

export function Journal195Widget(props: WidgetProps) {
  return <JournalEntry {...props} title="Fragment 5" detail="only what is true" />;
}