import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Breath152Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Sun Breath 3" detail="One breath at a time." />;
}