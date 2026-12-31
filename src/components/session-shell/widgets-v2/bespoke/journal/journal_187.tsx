import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { JournalEntry } from "./JournalEntry";

export function Journal187Widget(props: WidgetProps) {
  return <JournalEntry {...props} title="Word 5" detail="just the next sentence" />;
}