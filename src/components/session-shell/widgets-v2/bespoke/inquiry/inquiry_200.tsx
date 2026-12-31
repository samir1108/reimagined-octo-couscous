import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "./InquiryPrompt";

export function Inquiry200Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Question 6" detail="What is already enough?" />;
}