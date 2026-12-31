import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "./InquiryPrompt";

export function Inquiry158Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Lens 3" detail="What is already enough?" />;
}