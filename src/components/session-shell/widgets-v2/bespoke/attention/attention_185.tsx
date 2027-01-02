import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Attention185Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Attend 5" detail="Stay a moment longer." />;
}