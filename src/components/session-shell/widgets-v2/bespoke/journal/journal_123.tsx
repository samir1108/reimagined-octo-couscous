import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { JournalEntry } from "./JournalEntry";

export function Journal123Widget(props: WidgetProps) {
  return <JournalEntry {...props} title="Note 2" detail="only what is true" />;
}