import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Breath122Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Slow Inhale 2" detail="One breath at a time." />;
}