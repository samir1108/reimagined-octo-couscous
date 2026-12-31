import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "./InquiryPrompt";

export function Inquiry144Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Truth 3" detail="What wants to be seen?" />;
}