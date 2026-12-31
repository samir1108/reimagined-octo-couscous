import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "./InquiryPrompt";

export function Inquiry171Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Doubt 4" detail="What remains when you stop?" />;
}