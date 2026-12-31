import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { JournalEntry } from "./JournalEntry";

export function Journal134Widget(props: WidgetProps) {
  return <JournalEntry {...props} title="Memo 2" detail="leave nothing out" />;
}