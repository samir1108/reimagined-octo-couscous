import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Wisdom141Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Sutra 3" detail="Carry it into the day." />;
}