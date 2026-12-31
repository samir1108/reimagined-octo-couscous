import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "./InquiryPrompt";

export function Inquiry137Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Assumption 2" detail="Who is noticing?" />;
}