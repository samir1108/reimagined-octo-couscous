import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Arrival141Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Gentle Entry 2" detail="One breath to arrive." />;
}