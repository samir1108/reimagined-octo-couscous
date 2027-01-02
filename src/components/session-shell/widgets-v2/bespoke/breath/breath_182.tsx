import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Breath182Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Slow Inhale 5" detail="One breath at a time." />;
}