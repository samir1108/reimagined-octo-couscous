import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Creative116Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Beauty" detail="Shape what has no words." />;
}