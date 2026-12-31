import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "./InquiryPrompt";

export function Inquiry175Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Values 4" detail="What are you avoiding?" />;
}