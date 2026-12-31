import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { JournalEntry } from "./JournalEntry";

export function Journal140Widget(props: WidgetProps) {
  return <JournalEntry {...props} title="Free Write 3" detail="leave nothing out" />;
}