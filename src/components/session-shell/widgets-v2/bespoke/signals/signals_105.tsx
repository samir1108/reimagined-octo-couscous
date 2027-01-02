import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Signals105Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Screen Time" detail="Track it honestly." />;
}