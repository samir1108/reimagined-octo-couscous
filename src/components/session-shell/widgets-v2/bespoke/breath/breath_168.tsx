import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Breath168Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Alternate Nostril 4" detail="Notice the next breath." />;
}