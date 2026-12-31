import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { JournalEntry } from "./JournalEntry";

export function Journal104Widget(props: WidgetProps) {
  return <JournalEntry {...props} title="Diary" detail="leave nothing out" />;
}