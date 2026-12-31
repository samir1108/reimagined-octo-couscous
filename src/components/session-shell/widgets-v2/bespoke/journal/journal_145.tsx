import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { JournalEntry } from "./JournalEntry";

export function Journal145Widget(props: WidgetProps) {
  return <JournalEntry {...props} title="Page 3" detail="just the next sentence" />;
}