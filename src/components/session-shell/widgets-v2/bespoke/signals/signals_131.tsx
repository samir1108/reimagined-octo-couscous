import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Signals131Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Measure 2" detail="Read the signal." />;
}