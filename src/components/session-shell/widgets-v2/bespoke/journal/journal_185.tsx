import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { JournalEntry } from "./JournalEntry";

export function Journal185Widget(props: WidgetProps) {
  return <JournalEntry {...props} title="Page 5" detail="what wants to be said" />;
}