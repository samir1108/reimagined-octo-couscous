import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { JournalEntry } from "./JournalEntry";

export function Journal148Widget(props: WidgetProps) {
  return <JournalEntry {...props} title="Story 3" detail="one honest line" />;
}