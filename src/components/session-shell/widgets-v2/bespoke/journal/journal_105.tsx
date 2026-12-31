import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { JournalEntry } from "./JournalEntry";

export function Journal105Widget(props: WidgetProps) {
  return <JournalEntry {...props} title="Page" detail="only what is true" />;
}