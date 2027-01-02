import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Sound118Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Chord" detail="Listen until the room gets quiet." />;
}