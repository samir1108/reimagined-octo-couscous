import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { JournalEntry } from "./JournalEntry";

export function Journal158Widget(props: WidgetProps) {
  return <JournalEntry {...props} title="Poem 3" detail="leave nothing out" />;
}