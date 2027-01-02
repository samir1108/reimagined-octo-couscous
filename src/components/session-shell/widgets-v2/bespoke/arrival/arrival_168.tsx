import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Arrival168Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Arrival 4" detail="Nothing to prepare." />;
}