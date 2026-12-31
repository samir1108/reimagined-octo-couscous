import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Behavior176Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Will 4" detail="Keep the promise." />;
}