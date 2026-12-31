import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { JournalEntry } from "./JournalEntry";

export function Journal101Widget(props: WidgetProps) {
  return <JournalEntry {...props} title="Prompt" detail="what wants to be said" />;
}