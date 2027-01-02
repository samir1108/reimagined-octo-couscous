import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Arrival166Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Landing 4" detail="Land in the room." />;
}