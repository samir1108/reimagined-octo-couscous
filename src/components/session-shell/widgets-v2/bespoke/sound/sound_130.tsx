import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Sound130Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Music 2" detail="Listen until the room gets quiet." />;
}