import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { JournalEntry } from "./JournalEntry";

export function Journal160Widget(props: WidgetProps) {
  return <JournalEntry {...props} title="Free Write 4" detail="one honest line" />;
}