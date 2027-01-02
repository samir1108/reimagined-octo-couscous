import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Attention130Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Gaze 2" detail="Notice the next breath." />;
}