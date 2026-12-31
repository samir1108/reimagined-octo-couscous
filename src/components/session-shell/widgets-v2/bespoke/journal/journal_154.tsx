import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { JournalEntry } from "./JournalEntry";

export function Journal154Widget(props: WidgetProps) {
  return <JournalEntry {...props} title="Memo 3" detail="one honest line" />;
}