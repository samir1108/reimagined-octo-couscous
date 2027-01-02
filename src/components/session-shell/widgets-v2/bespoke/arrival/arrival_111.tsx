import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Arrival111Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Settling" detail="One breath to arrive." />;
}