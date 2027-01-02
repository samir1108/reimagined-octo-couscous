import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Sound106Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Ambient" detail="Listen until the room gets quiet." />;
}