import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Attention150Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Gaze 3" detail="One breath at a time." />;
}