import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { JournalEntry } from "./JournalEntry";

export function Journal203Widget(props: WidgetProps) {
  return <JournalEntry {...props} title="Note 6" detail="what wants to be said" />;
}