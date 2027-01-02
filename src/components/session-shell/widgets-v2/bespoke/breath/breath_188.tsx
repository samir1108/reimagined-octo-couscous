import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Breath188Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Alternate Nostril 5" detail="One breath at a time." />;
}