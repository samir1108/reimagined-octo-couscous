import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { JournalEntry } from "./JournalEntry";

export function Journal128Widget(props: WidgetProps) {
  return <JournalEntry {...props} title="Story 2" detail="leave nothing out" />;
}