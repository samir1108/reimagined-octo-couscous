import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Arrival100Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Threshold" detail="Land in the room." />;
}