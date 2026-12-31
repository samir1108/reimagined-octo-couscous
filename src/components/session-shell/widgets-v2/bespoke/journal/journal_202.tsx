import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { JournalEntry } from "./JournalEntry";

export function Journal202Widget(props: WidgetProps) {
  return <JournalEntry {...props} title="Reflection 6" detail="one honest line" />;
}