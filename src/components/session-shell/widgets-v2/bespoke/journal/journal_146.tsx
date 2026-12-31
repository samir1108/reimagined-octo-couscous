import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { JournalEntry } from "./JournalEntry";

export function Journal146Widget(props: WidgetProps) {
  return <JournalEntry {...props} title="Line 3" detail="leave nothing out" />;
}