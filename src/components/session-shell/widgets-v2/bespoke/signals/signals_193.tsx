import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Signals193Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Monitor 5" detail="Just the number." />;
}