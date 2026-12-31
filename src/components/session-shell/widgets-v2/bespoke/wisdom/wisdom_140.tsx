import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Wisdom140Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Teaching 3" detail="Keep one phrase." />;
}