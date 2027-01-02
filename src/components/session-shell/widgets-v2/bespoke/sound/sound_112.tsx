import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Sound112Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Melody" detail="Listen until the room gets quiet." />;
}