import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Arrival108Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Opening" detail="Nothing to prepare." />;
}