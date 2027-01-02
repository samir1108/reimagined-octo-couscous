import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Sound142Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Hum 3" detail="Listen until the room gets quiet." />;
}