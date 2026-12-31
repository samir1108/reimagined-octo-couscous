import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "./InquiryPrompt";

export function Inquiry141Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Inquiry 3" detail="What remains when you stop?" />;
}