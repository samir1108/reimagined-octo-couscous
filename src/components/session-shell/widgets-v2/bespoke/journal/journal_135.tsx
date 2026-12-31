import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { JournalEntry } from "./JournalEntry";

export function Journal135Widget(props: WidgetProps) {
  return <JournalEntry {...props} title="Fragment 2" detail="only what is true" />;
}