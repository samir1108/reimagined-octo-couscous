import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Arrival118Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="First Breath" detail="Land in the room." />;
}