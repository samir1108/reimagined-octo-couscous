import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Behavior170Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Consistency 4" detail="Keep the promise." />;
}