import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Arrival132Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Settling 2" detail="Nothing to prepare." />;
}