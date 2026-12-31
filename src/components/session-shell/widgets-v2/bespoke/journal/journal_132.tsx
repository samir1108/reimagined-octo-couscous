import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { JournalEntry } from "./JournalEntry";

export function Journal132Widget(props: WidgetProps) {
  return <JournalEntry {...props} title="Entry 2" detail="no polish needed" />;
}