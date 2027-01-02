import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Signals109Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Vital" detail="Just the number." />;
}