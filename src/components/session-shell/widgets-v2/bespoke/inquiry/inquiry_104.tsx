import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "./InquiryPrompt";

export function Inquiry104Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Truth" detail="What is already enough?" />;
}