import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Creative158Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Flow 3" detail="Shape what has no words." />;
}