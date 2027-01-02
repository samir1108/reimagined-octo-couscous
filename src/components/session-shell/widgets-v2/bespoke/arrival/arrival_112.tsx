import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Arrival112Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Grounding" detail="Land in the room." />;
}