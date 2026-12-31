import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { JournalEntry } from "./JournalEntry";

export function Journal164Widget(props: WidgetProps) {
  return <JournalEntry {...props} title="Diary 4" detail="leave nothing out" />;
}