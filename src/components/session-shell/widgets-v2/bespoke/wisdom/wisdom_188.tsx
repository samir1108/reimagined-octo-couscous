import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Wisdom188Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Contemplate 5" detail="Keep one phrase." />;
}