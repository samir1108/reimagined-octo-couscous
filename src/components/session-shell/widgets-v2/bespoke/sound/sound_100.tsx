import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Sound100Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Tone" detail="Listen until the room gets quiet." />;
}