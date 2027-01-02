import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Meta168Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Mode 4" detail="Set the room." />;
}