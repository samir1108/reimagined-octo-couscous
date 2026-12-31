import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "./InquiryPrompt";

export function Inquiry162Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Self 4" detail="What wants to be seen?" />;
}