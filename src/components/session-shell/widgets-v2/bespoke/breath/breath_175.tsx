import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Breath175Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Hold Practice 4" detail="Stay a moment longer." />;
}