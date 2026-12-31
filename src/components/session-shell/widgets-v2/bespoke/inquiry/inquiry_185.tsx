import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "./InquiryPrompt";

export function Inquiry185Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Probe 5" detail="Who is noticing?" />;
}