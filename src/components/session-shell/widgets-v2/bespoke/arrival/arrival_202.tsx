import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Arrival202Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="First Breath 5" detail="Land in the room." />;
}