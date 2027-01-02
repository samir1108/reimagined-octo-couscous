import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Attention186Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Presence 5" detail="One breath at a time." />;
}