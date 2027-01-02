import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Arrival198Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Anchoring 5" detail="Nothing to prepare." />;
}