import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Attention203Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Witness 6" detail="Stay a moment longer." />;
}