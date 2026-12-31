import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { JournalEntry } from "./JournalEntry";

export function Journal108Widget(props: WidgetProps) {
  return <JournalEntry {...props} title="Story" detail="no polish needed" />;
}