import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "./InquiryPrompt";

export function Inquiry197Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Assumption 5" detail="Who is noticing?" />;
}