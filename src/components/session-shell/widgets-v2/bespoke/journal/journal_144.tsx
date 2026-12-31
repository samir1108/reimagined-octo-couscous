import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { JournalEntry } from "./JournalEntry";

export function Journal144Widget(props: WidgetProps) {
  return <JournalEntry {...props} title="Diary 3" detail="no polish needed" />;
}