import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { JournalEntry } from "./JournalEntry";

export function Journal204Widget(props: WidgetProps) {
  return <JournalEntry {...props} title="Diary 6" detail="no polish needed" />;
}