import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Arrival148Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Entry 3" detail="Land in the room." />;
}