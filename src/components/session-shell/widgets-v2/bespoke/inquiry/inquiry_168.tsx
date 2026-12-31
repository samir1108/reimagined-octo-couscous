import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "./InquiryPrompt";

export function Inquiry168Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Contemplate 4" detail="What wants to be seen?" />;
}