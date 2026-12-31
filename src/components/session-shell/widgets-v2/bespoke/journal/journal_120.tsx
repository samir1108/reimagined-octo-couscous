import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { JournalEntry } from "./JournalEntry";

export function Journal120Widget(props: WidgetProps) {
  return <JournalEntry {...props} title="Free Write 2" detail="no polish needed" />;
}