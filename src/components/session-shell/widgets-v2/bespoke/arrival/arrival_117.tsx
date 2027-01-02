import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Arrival117Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Start Line" detail="One breath to arrive." />;
}