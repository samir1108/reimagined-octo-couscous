import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { JournalEntry } from "./JournalEntry";

export function Journal147Widget(props: WidgetProps) {
  return <JournalEntry {...props} title="Word 3" detail="only what is true" />;
}