import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Breath187Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Breath Ladder 5" detail="Stay a moment longer." />;
}