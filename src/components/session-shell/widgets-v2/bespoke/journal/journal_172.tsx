import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { JournalEntry } from "./JournalEntry";

export function Journal172Widget(props: WidgetProps) {
  return <JournalEntry {...props} title="Entry 4" detail="one honest line" />;
}