import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Signals103Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="HRV" detail="Just the number." />;
}