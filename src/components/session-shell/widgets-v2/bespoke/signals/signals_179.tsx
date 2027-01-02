import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Signals179Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Log 4" detail="Read the signal." />;
}