import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Meta150Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Style 3" detail="Set the room." />;
}