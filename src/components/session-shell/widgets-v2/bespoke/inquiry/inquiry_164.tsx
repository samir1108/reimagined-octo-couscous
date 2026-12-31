import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "./InquiryPrompt";

export function Inquiry164Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Truth 4" detail="What is already enough?" />;
}