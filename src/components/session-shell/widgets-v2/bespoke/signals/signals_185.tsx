import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Signals185Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Screen Time 5" detail="Read the signal." />;
}