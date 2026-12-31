import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { JournalEntry } from "./JournalEntry";

export function Journal129Widget(props: WidgetProps) {
  return <JournalEntry {...props} title="Memory 2" detail="only what is true" />;
}