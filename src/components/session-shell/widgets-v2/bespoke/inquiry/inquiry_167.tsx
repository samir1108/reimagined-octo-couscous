import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "./InquiryPrompt";

export function Inquiry167Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Reflect 4" detail="Who is noticing?" />;
}