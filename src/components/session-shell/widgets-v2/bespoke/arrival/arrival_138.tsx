import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Arrival138Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Start Line 2" detail="Nothing to prepare." />;
}