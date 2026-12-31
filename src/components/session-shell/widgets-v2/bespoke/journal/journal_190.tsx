import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { JournalEntry } from "./JournalEntry";

export function Journal190Widget(props: WidgetProps) {
  return <JournalEntry {...props} title="Capture 5" detail="one honest line" />;
}