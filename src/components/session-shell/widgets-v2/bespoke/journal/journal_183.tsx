import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { JournalEntry } from "./JournalEntry";

export function Journal183Widget(props: WidgetProps) {
  return <JournalEntry {...props} title="Note 5" detail="only what is true" />;
}