import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Meta138Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Time 2" detail="Set the room." />;
}