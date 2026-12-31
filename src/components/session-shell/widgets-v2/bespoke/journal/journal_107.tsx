import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { JournalEntry } from "./JournalEntry";

export function Journal107Widget(props: WidgetProps) {
  return <JournalEntry {...props} title="Word" detail="what wants to be said" />;
}