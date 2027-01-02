import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Sound183Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Drone 5" detail="Hear, then rest." />;
}