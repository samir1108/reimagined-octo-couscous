import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "./InquiryPrompt";

export function Inquiry130Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Curiosity 2" detail="What is true before the story?" />;
}