import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { JournalEntry } from "./JournalEntry";

export function Journal161Widget(props: WidgetProps) {
  return <JournalEntry {...props} title="Prompt 4" detail="what wants to be said" />;
}