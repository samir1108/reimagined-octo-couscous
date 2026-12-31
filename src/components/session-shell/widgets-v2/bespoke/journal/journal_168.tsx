import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { JournalEntry } from "./JournalEntry";

export function Journal168Widget(props: WidgetProps) {
  return <JournalEntry {...props} title="Story 4" detail="no polish needed" />;
}