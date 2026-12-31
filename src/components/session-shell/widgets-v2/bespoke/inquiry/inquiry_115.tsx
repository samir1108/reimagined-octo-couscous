import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "./InquiryPrompt";

export function Inquiry115Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Values" detail="What are you avoiding?" />;
}