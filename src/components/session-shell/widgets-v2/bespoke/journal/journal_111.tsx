import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { JournalEntry } from "./JournalEntry";

export function Journal111Widget(props: WidgetProps) {
  return <JournalEntry {...props} title="Record" detail="only what is true" />;
}