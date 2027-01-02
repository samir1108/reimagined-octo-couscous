import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Arrival123Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Welcome 2" detail="One breath to arrive." />;
}