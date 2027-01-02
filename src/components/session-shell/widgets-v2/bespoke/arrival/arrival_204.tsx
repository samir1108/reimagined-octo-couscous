import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Arrival204Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Gentle Entry 5" detail="Nothing to prepare." />;
}