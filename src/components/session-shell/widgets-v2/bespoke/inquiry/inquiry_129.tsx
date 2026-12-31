import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "./InquiryPrompt";

export function Inquiry129Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Wonder 2" detail="What remains when you stop?" />;
}