import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "./InquiryPrompt";

export function Inquiry170Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Curiosity 4" detail="What is already enough?" />;
}