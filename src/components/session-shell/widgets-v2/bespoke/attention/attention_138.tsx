import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Attention138Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Clear 2" detail="One breath at a time." />;
}