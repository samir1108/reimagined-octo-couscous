import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Wisdom165Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Text 4" detail="Carry it into the day." />;
}