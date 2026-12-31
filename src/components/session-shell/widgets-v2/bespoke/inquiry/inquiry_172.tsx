import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "./InquiryPrompt";

export function Inquiry172Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Certainty 4" detail="What is true before the story?" />;
}