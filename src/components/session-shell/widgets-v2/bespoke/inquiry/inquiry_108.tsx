import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "./InquiryPrompt";

export function Inquiry108Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Contemplate" detail="What wants to be seen?" />;
}