import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { JournalEntry } from "./JournalEntry";

export function Journal159Widget(props: WidgetProps) {
  return <JournalEntry {...props} title="Verse 3" detail="only what is true" />;
}