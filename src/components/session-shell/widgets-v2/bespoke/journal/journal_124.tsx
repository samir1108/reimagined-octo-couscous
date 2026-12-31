import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { JournalEntry } from "./JournalEntry";

export function Journal124Widget(props: WidgetProps) {
  return <JournalEntry {...props} title="Diary 2" detail="one honest line" />;
}