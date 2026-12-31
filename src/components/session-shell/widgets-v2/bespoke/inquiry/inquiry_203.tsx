import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "./InquiryPrompt";

export function Inquiry203Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Who Am I 6" detail="Who is noticing?" />;
}