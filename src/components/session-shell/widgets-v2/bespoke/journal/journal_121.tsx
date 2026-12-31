import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { JournalEntry } from "./JournalEntry";

export function Journal121Widget(props: WidgetProps) {
  return <JournalEntry {...props} title="Prompt 2" detail="just the next sentence" />;
}