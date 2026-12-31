import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { JournalEntry } from "./JournalEntry";

export function Journal119Widget(props: WidgetProps) {
  return <JournalEntry {...props} title="Verse" detail="what wants to be said" />;
}