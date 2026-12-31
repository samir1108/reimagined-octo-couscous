import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Creative146Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Create 3" detail="Shape what has no words." />;
}