import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { JournalEntry } from "./JournalEntry";

export function Journal136Widget(props: WidgetProps) {
  return <JournalEntry {...props} title="Sketch 2" detail="one honest line" />;
}