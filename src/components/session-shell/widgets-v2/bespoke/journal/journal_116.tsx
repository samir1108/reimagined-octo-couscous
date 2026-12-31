import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { JournalEntry } from "./JournalEntry";

export function Journal116Widget(props: WidgetProps) {
  return <JournalEntry {...props} title="Sketch" detail="leave nothing out" />;
}