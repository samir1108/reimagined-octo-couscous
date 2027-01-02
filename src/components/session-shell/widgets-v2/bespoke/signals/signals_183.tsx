import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Signals183Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="HRV 5" detail="Track it honestly." />;
}