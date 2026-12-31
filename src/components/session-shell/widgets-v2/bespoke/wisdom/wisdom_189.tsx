import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Wisdom189Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Dharma 5" detail="Carry it into the day." />;
}