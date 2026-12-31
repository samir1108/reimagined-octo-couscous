import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { JournalEntry } from "./JournalEntry";

export function Journal149Widget(props: WidgetProps) {
  return <JournalEntry {...props} title="Memory 3" detail="what wants to be said" />;
}