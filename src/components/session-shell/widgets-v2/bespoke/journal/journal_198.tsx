import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { JournalEntry } from "./JournalEntry";

export function Journal198Widget(props: WidgetProps) {
  return <JournalEntry {...props} title="Poem 5" detail="no polish needed" />;
}