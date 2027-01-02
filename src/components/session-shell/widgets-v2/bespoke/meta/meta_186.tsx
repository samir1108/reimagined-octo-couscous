import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Meta186Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Settings 5" detail="Set the room." />;
}