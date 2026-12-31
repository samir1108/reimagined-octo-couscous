import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { JournalEntry } from "./JournalEntry";

export function Journal106Widget(props: WidgetProps) {
  return <JournalEntry {...props} title="Line" detail="one honest line" />;
}