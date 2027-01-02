import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Meta198Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Time 5" detail="Set the room." />;
}