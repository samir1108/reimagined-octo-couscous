import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { JournalEntry } from "./JournalEntry";

export function Journal155Widget(props: WidgetProps) {
  return <JournalEntry {...props} title="Fragment 3" detail="what wants to be said" />;
}