import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { JournalEntry } from "./JournalEntry";

export function Journal153Widget(props: WidgetProps) {
  return <JournalEntry {...props} title="Log 3" detail="only what is true" />;
}