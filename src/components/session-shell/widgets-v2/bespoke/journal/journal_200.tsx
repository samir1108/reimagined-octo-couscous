import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { JournalEntry } from "./JournalEntry";

export function Journal200Widget(props: WidgetProps) {
  return <JournalEntry {...props} title="Free Write 6" detail="leave nothing out" />;
}