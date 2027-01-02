import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Signals175Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Sense 4" detail="Just the number." />;
}