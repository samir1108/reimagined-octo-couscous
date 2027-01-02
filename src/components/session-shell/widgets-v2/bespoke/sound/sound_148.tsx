import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Sound148Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Listening 3" detail="Listen until the room gets quiet." />;
}