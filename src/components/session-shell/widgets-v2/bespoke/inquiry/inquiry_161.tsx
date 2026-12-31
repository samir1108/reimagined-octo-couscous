import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "./InquiryPrompt";

export function Inquiry161Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Inquiry 4" detail="Who is noticing?" />;
}