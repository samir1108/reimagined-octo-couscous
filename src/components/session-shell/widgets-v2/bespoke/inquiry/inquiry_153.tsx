import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "./InquiryPrompt";

export function Inquiry153Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Meaning 3" detail="What remains when you stop?" />;
}