import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "./InquiryPrompt";

export function Inquiry139Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Perspective 2" detail="What are you avoiding?" />;
}