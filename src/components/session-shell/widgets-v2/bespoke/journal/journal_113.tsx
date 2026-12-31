import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { JournalEntry } from "./JournalEntry";

export function Journal113Widget(props: WidgetProps) {
  return <JournalEntry {...props} title="Log" detail="what wants to be said" />;
}