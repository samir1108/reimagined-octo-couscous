import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { JournalEntry } from "./JournalEntry";

export function Journal199Widget(props: WidgetProps) {
  return <JournalEntry {...props} title="Verse 5" detail="just the next sentence" />;
}