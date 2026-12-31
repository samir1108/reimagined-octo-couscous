import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { JournalEntry } from "./JournalEntry";

export function Journal180Widget(props: WidgetProps) {
  return <JournalEntry {...props} title="Free Write 5" detail="no polish needed" />;
}