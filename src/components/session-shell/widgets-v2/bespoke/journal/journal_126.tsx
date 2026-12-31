import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { JournalEntry } from "./JournalEntry";

export function Journal126Widget(props: WidgetProps) {
  return <JournalEntry {...props} title="Line 2" detail="no polish needed" />;
}