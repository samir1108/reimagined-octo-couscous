import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Breath140Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Calm Breath 3" detail="One breath at a time." />;
}