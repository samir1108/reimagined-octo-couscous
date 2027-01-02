import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Meta144Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Pause 3" detail="Set the room." />;
}