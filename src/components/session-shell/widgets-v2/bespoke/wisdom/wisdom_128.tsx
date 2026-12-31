import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Wisdom128Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Contemplate 2" detail="Keep one phrase." />;
}