import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Creative176Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Beauty 4" detail="Shape what has no words." />;
}