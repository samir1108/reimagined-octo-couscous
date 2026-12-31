import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "./InquiryPrompt";

export function Inquiry194Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Purpose 5" detail="What is already enough?" />;
}