import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Attention125Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Attend 2" detail="Stay a moment longer." />;
}