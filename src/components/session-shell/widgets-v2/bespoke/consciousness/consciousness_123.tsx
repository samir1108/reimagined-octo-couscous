import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Consciousness123Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Presence 2" detail="Be the looking." />;
}