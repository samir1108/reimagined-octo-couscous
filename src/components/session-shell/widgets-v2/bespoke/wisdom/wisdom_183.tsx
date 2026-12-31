import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Wisdom183Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Quote 5" detail="Carry it into the day." />;
}