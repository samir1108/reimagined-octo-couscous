import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Signals165Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Screen Time 4" detail="Track it honestly." />;
}