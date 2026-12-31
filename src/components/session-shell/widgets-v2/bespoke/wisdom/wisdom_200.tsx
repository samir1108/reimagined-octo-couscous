import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Wisdom200Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Teaching 6" detail="Keep one phrase." />;
}