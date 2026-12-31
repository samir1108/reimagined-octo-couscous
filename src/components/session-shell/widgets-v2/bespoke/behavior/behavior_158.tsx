import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Behavior158Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Response 3" detail="Keep the promise." />;
}