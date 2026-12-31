import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Creative152Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Form 3" detail="Shape what has no words." />;
}