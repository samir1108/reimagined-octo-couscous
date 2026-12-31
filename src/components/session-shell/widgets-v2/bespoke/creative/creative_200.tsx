import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Creative200Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Draw 6" detail="Shape what has no words." />;
}