import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Wisdom129Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Dharma 2" detail="Carry it into the day." />;
}