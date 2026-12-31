import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Creative128Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Visualize 2" detail="Shape what has no words." />;
}