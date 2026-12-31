import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { JournalEntry } from "./JournalEntry";

export function Journal117Widget(props: WidgetProps) {
  return <JournalEntry {...props} title="Letter" detail="only what is true" />;
}