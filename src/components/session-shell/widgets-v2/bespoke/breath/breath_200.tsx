import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Breath200Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Calm Breath 6" detail="One breath at a time." />;
}