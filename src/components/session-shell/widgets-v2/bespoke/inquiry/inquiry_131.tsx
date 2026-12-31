import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "./InquiryPrompt";

export function Inquiry131Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Doubt 2" detail="Who is noticing?" />;
}