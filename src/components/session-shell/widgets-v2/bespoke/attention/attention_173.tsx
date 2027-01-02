import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Attention173Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Choiceless 4" detail="Stay a moment longer." />;
}