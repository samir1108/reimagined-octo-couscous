import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { JournalEntry } from "./JournalEntry";

export function Journal166Widget(props: WidgetProps) {
  return <JournalEntry {...props} title="Line 4" detail="one honest line" />;
}