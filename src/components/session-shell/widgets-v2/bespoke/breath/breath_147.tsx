import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Breath147Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Breath Ladder 3" detail="Let attention rest here." />;
}