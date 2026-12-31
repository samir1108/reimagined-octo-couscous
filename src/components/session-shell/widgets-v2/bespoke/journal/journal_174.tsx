import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { JournalEntry } from "./JournalEntry";

export function Journal174Widget(props: WidgetProps) {
  return <JournalEntry {...props} title="Memo 4" detail="no polish needed" />;
}