import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { JournalEntry } from "./JournalEntry";

export function Journal118Widget(props: WidgetProps) {
  return <JournalEntry {...props} title="Poem" detail="one honest line" />;
}