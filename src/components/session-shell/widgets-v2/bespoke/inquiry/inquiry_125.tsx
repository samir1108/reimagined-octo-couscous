import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "./InquiryPrompt";

export function Inquiry125Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Probe 2" detail="Who is noticing?" />;
}