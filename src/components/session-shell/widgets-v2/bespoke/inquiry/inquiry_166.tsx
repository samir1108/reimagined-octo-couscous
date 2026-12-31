import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "./InquiryPrompt";

export function Inquiry166Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Examine 4" detail="What is true before the story?" />;
}