import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Attention198Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Clear 5" detail="One breath at a time." />;
}