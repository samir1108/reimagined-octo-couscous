import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "./InquiryPrompt";

export function Inquiry192Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Certainty 5" detail="What wants to be seen?" />;
}