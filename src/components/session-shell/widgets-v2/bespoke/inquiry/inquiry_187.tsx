import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "./InquiryPrompt";

export function Inquiry187Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Reflect 5" detail="What are you avoiding?" />;
}