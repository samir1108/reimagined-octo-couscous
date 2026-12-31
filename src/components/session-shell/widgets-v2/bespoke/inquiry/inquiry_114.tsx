import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "./InquiryPrompt";

export function Inquiry114Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Purpose" detail="What wants to be seen?" />;
}