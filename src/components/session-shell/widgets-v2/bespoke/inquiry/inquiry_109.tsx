import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "./InquiryPrompt";

export function Inquiry109Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Wonder" detail="What are you avoiding?" />;
}