import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "./InquiryPrompt";

export function Inquiry201Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Inquiry 6" detail="What remains when you stop?" />;
}