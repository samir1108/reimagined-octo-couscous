import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Behavior188Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Practice 5" detail="Keep the promise." />;
}