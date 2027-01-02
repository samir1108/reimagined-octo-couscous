import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Signals125Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Screen Time 2" detail="Read the signal." />;
}