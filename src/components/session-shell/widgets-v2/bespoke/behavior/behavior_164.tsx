import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Behavior164Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Plan 4" detail="Keep the promise." />;
}