import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "./InquiryPrompt";

export function Inquiry106Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Examine" detail="What is true before the story?" />;
}