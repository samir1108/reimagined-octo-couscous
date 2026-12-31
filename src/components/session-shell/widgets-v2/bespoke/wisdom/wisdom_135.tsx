import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Wisdom135Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Understanding 2" detail="Carry it into the day." />;
}