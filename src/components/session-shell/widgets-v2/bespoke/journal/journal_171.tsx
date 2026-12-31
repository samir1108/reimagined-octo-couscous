import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { JournalEntry } from "./JournalEntry";

export function Journal171Widget(props: WidgetProps) {
  return <JournalEntry {...props} title="Record 4" detail="only what is true" />;
}