import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { JournalEntry } from "./JournalEntry";

export function Journal100Widget(props: WidgetProps) {
  return <JournalEntry {...props} title="Free Write" detail="one honest line" />;
}