import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "./InquiryPrompt";

export function Inquiry157Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Assumption 3" detail="What are you avoiding?" />;
}