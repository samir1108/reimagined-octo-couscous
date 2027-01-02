import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Breath133Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Quiet Breath 2" detail="Stay a moment longer." />;
}