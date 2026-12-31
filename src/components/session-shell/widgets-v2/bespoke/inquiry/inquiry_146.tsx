import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "./InquiryPrompt";

export function Inquiry146Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Examine 3" detail="What is already enough?" />;
}