import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "./InquiryPrompt";

export function Inquiry169Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Wonder 4" detail="What are you avoiding?" />;
}