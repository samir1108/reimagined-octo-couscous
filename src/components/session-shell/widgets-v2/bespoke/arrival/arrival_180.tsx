import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Arrival180Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Start Line 4" detail="Nothing to prepare." />;
}