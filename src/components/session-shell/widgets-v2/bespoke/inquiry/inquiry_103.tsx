import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "./InquiryPrompt";

export function Inquiry103Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Who Am I" detail="What are you avoiding?" />;
}