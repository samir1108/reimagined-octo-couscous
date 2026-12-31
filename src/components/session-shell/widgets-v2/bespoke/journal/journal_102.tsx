import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { JournalEntry } from "./JournalEntry";

export function Journal102Widget(props: WidgetProps) {
  return <JournalEntry {...props} title="Reflection" detail="no polish needed" />;
}