import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Arrival177Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Anchoring 4" detail="One breath to arrive." />;
}