import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "./InquiryPrompt";

export function Inquiry190Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Curiosity 5" detail="What is true before the story?" />;
}