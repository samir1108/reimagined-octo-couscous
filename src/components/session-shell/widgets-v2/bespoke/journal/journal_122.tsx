import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { JournalEntry } from "./JournalEntry";

export function Journal122Widget(props: WidgetProps) {
  return <JournalEntry {...props} title="Reflection 2" detail="leave nothing out" />;
}