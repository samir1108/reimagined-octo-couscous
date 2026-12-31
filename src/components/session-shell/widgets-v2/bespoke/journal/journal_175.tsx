import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { JournalEntry } from "./JournalEntry";

export function Journal175Widget(props: WidgetProps) {
  return <JournalEntry {...props} title="Fragment 4" detail="just the next sentence" />;
}