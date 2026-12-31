import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { JournalEntry } from "./JournalEntry";

export function Journal133Widget(props: WidgetProps) {
  return <JournalEntry {...props} title="Log 2" detail="just the next sentence" />;
}