import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Wisdom201Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Sutra 6" detail="Carry it into the day." />;
}