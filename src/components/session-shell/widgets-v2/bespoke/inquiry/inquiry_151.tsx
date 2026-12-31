import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "./InquiryPrompt";

export function Inquiry151Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Doubt 3" detail="What are you avoiding?" />;
}