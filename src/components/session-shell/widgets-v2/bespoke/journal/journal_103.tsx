import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { JournalEntry } from "./JournalEntry";

export function Journal103Widget(props: WidgetProps) {
  return <JournalEntry {...props} title="Note" detail="just the next sentence" />;
}