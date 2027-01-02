import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Attention167Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Clarity 4" detail="Stay a moment longer." />;
}