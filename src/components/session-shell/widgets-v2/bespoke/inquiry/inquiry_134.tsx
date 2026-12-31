import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "./InquiryPrompt";

export function Inquiry134Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Purpose 2" detail="What is already enough?" />;
}