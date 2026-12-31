import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { JournalEntry } from "./JournalEntry";

export function Journal114Widget(props: WidgetProps) {
  return <JournalEntry {...props} title="Memo" detail="no polish needed" />;
}