import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Arrival156Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Anchoring 3" detail="Nothing to prepare." />;
}