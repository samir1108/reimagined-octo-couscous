import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { JournalEntry } from "./JournalEntry";

export function Journal169Widget(props: WidgetProps) {
  return <JournalEntry {...props} title="Memory 4" detail="just the next sentence" />;
}