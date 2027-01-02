import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Signals107Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Stress" detail="Read the signal." />;
}