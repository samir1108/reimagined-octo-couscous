import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Breath127Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Breath Ladder 2" detail="Stay a moment longer." />;
}