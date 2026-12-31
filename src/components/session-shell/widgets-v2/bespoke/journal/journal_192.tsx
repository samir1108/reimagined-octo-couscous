import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { JournalEntry } from "./JournalEntry";

export function Journal192Widget(props: WidgetProps) {
  return <JournalEntry {...props} title="Entry 5" detail="no polish needed" />;
}