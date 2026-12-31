import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "./InquiryPrompt";

export function Inquiry116Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Belief" detail="What is already enough?" />;
}