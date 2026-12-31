import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { JournalEntry } from "./JournalEntry";

export function Journal162Widget(props: WidgetProps) {
  return <JournalEntry {...props} title="Reflection 4" detail="no polish needed" />;
}