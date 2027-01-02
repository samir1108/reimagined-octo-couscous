import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Arrival153Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Settling 3" detail="One breath to arrive." />;
}