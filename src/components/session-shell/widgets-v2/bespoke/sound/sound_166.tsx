import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Sound166Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Ambient 4" detail="Listen until the room gets quiet." />;
}