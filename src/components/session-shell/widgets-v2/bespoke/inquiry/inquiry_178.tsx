import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "./InquiryPrompt";

export function Inquiry178Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Lens 4" detail="What is true before the story?" />;
}