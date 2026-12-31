import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { JournalEntry } from "./JournalEntry";

export function Journal152Widget(props: WidgetProps) {
  return <JournalEntry {...props} title="Entry 3" detail="leave nothing out" />;
}