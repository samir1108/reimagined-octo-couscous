import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { JournalEntry } from "./JournalEntry";

export function Journal188Widget(props: WidgetProps) {
  return <JournalEntry {...props} title="Story 5" detail="leave nothing out" />;
}