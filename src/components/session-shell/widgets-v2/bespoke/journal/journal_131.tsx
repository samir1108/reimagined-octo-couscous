import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { JournalEntry } from "./JournalEntry";

export function Journal131Widget(props: WidgetProps) {
  return <JournalEntry {...props} title="Record 2" detail="what wants to be said" />;
}