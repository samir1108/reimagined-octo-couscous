import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { JournalEntry } from "./JournalEntry";

export function Journal139Widget(props: WidgetProps) {
  return <JournalEntry {...props} title="Verse 2" detail="just the next sentence" />;
}