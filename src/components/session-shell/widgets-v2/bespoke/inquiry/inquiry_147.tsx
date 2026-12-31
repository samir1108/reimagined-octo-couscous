import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "./InquiryPrompt";

export function Inquiry147Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Reflect 3" detail="What remains when you stop?" />;
}