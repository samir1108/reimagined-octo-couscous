import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Attention144Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Observe 3" detail="One breath at a time." />;
}