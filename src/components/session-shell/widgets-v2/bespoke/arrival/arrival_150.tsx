import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Arrival150Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Opening 3" detail="Nothing to prepare." />;
}