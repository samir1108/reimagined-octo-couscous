import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Creative188Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Visualize 5" detail="Shape what has no words." />;
}