import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Breath169Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Ocean Breath 4" detail="Stay a moment longer." />;
}