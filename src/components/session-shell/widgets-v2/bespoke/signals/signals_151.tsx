import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Signals151Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Measure 3" detail="Just the number." />;
}