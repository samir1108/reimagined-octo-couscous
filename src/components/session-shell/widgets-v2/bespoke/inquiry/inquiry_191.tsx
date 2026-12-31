import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "./InquiryPrompt";

export function Inquiry191Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Doubt 5" detail="Who is noticing?" />;
}