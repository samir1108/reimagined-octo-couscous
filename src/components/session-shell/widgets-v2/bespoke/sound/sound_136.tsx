import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Sound136Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Echo 2" detail="Listen until the room gets quiet." />;
}