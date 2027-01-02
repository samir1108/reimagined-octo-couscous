import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Arrival172Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Beginning 4" detail="Land in the room." />;
}