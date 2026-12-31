import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "./InquiryPrompt";

export function Inquiry180Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Question 5" detail="What wants to be seen?" />;
}