import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Arrival142Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Threshold 3" detail="Land in the room." />;
}