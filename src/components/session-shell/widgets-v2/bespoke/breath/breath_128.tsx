import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Breath128Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Alternate Nostril 2" detail="One breath at a time." />;
}