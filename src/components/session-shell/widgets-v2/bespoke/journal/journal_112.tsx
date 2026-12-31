import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { JournalEntry } from "./JournalEntry";

export function Journal112Widget(props: WidgetProps) {
  return <JournalEntry {...props} title="Entry" detail="one honest line" />;
}