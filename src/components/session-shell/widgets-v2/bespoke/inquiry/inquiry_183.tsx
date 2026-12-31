import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "./InquiryPrompt";

export function Inquiry183Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Who Am I 5" detail="What remains when you stop?" />;
}