import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Behavior123Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Commitment 2" detail="Do it without commentary." />;
}