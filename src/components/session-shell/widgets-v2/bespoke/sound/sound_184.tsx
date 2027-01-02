import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Sound184Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Bell 5" detail="Listen until the room gets quiet." />;
}