import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { JournalEntry } from "./JournalEntry";

export function Journal170Widget(props: WidgetProps) {
  return <JournalEntry {...props} title="Capture 4" detail="leave nothing out" />;
}