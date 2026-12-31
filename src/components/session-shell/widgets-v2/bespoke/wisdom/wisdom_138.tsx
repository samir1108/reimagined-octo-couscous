import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Wisdom138Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Guide 2" detail="Let the meaning come to you." />;
}