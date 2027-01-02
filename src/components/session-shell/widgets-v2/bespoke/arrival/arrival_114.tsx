import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Arrival114Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Anchoring" detail="Nothing to prepare." />;
}