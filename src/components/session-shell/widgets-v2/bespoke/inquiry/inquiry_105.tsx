import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "./InquiryPrompt";

export function Inquiry105Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Probe" detail="What remains when you stop?" />;
}