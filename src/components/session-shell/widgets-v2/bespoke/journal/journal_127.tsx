import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { JournalEntry } from "./JournalEntry";

export function Journal127Widget(props: WidgetProps) {
  return <JournalEntry {...props} title="Word 2" detail="just the next sentence" />;
}