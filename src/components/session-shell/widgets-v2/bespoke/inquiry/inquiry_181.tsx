import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "./InquiryPrompt";

export function Inquiry181Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Inquiry 5" detail="What are you avoiding?" />;
}