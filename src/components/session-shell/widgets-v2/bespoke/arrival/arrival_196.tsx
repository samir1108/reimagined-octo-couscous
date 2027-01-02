import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Arrival196Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Grounding 5" detail="Land in the room." />;
}