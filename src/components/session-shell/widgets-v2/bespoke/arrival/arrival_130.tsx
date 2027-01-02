import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Arrival130Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Beginning 2" detail="Land in the room." />;
}