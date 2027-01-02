import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Breath163Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Box Breath 4" detail="Stay a moment longer." />;
}