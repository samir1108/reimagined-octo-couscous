import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { JournalEntry } from "./JournalEntry";

export function Journal115Widget(props: WidgetProps) {
  return <JournalEntry {...props} title="Fragment" detail="just the next sentence" />;
}