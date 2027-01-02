import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Breath151Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Moon Breath 3" detail="Stay a moment longer." />;
}