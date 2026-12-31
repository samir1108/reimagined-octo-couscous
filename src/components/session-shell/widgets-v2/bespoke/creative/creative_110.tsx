import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Creative110Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Art" detail="Shape what has no words." />;
}