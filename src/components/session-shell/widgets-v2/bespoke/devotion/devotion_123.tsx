import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Devotion123Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Puja 2" detail="Remember what matters." />;
}