import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Attention168Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Stillness 4" detail="One breath at a time." />;
}