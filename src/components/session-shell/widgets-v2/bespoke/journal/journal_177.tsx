import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { JournalEntry } from "./JournalEntry";

export function Journal177Widget(props: WidgetProps) {
  return <JournalEntry {...props} title="Letter 4" detail="only what is true" />;
}