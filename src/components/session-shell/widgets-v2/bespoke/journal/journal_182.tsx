import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { JournalEntry } from "./JournalEntry";

export function Journal182Widget(props: WidgetProps) {
  return <JournalEntry {...props} title="Reflection 5" detail="leave nothing out" />;
}