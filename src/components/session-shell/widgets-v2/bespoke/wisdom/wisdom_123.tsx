import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Wisdom123Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Quote 2" detail="Carry it into the day." />;
}