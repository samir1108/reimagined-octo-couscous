import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "./InquiryPrompt";

export function Inquiry204Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Truth 6" detail="What wants to be seen?" />;
}