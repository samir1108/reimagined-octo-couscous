import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "./InquiryPrompt";

export function Inquiry111Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Doubt" detail="What remains when you stop?" />;
}