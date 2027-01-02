import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Attention149Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Concentration 3" detail="Stay a moment longer." />;
}