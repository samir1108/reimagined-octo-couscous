import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Behavior110Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Consistency" detail="Keep the promise." />;
}