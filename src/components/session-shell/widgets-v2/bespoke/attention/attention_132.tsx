import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Attention132Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Open Awareness 2" detail="One breath at a time." />;
}