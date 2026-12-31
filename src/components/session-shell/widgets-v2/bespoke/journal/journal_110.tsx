import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { JournalEntry } from "./JournalEntry";

export function Journal110Widget(props: WidgetProps) {
  return <JournalEntry {...props} title="Capture" detail="leave nothing out" />;
}