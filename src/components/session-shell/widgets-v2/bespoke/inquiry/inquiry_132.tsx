import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "./InquiryPrompt";

export function Inquiry132Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Certainty 2" detail="What wants to be seen?" />;
}