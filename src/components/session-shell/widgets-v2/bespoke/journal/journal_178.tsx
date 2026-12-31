import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { JournalEntry } from "./JournalEntry";

export function Journal178Widget(props: WidgetProps) {
  return <JournalEntry {...props} title="Poem 4" detail="one honest line" />;
}