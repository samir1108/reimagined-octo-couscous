import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Arrival147Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Arrival 3" detail="One breath to arrive." />;
}