import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { JournalEntry } from "./JournalEntry";

export function Journal165Widget(props: WidgetProps) {
  return <JournalEntry {...props} title="Page 4" detail="only what is true" />;
}