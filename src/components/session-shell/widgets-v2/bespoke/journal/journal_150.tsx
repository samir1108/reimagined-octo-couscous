import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { JournalEntry } from "./JournalEntry";

export function Journal150Widget(props: WidgetProps) {
  return <JournalEntry {...props} title="Capture 3" detail="no polish needed" />;
}