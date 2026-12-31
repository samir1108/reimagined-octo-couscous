import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Creative140Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Draw 3" detail="Shape what has no words." />;
}