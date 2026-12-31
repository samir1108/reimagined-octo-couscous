import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { JournalEntry } from "./JournalEntry";

export function Journal201Widget(props: WidgetProps) {
  return <JournalEntry {...props} title="Prompt 6" detail="only what is true" />;
}