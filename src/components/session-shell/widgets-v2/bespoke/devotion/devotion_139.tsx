import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Devotion139Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Ceremony 2" detail="Repeat gently." />;
}