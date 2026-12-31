import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "./InquiryPrompt";

export function Inquiry150Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Curiosity 3" detail="What wants to be seen?" />;
}