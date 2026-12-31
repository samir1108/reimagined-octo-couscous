import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Wisdom110Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Path" detail="Keep one phrase." />;
}