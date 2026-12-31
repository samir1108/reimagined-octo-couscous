import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "./InquiryPrompt";

export function Inquiry123Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Who Am I 2" detail="What remains when you stop?" />;
}