import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { JournalEntry } from "./JournalEntry";

export function Journal138Widget(props: WidgetProps) {
  return <JournalEntry {...props} title="Poem 2" detail="no polish needed" />;
}