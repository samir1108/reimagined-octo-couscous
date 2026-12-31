import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "./InquiryPrompt";

export function Inquiry176Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Belief 4" detail="What is already enough?" />;
}