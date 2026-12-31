import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { JournalEntry } from "./JournalEntry";

export function Journal189Widget(props: WidgetProps) {
  return <JournalEntry {...props} title="Memory 5" detail="only what is true" />;
}