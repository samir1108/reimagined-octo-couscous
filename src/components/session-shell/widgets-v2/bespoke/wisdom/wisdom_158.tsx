import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Wisdom158Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Guide 3" detail="Keep one phrase." />;
}