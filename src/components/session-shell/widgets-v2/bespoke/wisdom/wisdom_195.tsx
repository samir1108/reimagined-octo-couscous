import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Wisdom195Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Understanding 5" detail="Carry it into the day." />;
}