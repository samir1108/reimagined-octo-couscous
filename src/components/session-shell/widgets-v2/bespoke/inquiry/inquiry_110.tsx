import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "./InquiryPrompt";

export function Inquiry110Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Curiosity" detail="What is already enough?" />;
}