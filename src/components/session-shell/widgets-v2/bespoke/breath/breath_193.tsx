import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Breath193Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Quiet Breath 5" detail="Stay a moment longer." />;
}