import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "./InquiryPrompt";

export function Inquiry148Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Contemplate 3" detail="What is true before the story?" />;
}