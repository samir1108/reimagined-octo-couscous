import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "./InquiryPrompt";

export function Inquiry173Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Meaning 4" detail="Who is noticing?" />;
}