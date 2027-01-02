import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Signals123Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="HRV 2" detail="Track it honestly." />;
}