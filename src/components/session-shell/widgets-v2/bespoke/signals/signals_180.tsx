import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Signals180Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Pulse 5" detail="No interpretation." />;
}