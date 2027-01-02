import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Signals121Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Heart 2" detail="Just the number." />;
}