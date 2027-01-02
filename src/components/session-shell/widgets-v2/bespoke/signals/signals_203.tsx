import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Signals203Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="HRV 6" detail="Read the signal." />;
}