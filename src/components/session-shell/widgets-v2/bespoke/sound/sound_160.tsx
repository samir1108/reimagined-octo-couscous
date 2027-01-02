import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Sound160Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Tone 4" detail="Listen until the room gets quiet." />;
}