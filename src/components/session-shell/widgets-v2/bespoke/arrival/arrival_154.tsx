import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Arrival154Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Grounding 3" detail="Land in the room." />;
}