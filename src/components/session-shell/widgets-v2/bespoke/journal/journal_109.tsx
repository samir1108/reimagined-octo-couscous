import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { JournalEntry } from "./JournalEntry";

export function Journal109Widget(props: WidgetProps) {
  return <JournalEntry {...props} title="Memory" detail="just the next sentence" />;
}