import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Wisdom170Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Path 4" detail="Keep one phrase." />;
}