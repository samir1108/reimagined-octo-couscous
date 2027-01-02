import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Sound154Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Resonance 3" detail="Listen until the room gets quiet." />;
}