import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Signals169Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Vital 4" detail="Just the number." />;
}