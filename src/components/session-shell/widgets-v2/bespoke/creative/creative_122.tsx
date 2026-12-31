import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Creative122Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Sketch 2" detail="Shape what has no words." />;
}