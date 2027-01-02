import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Attention190Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Gaze 5" detail="Notice the next breath." />;
}