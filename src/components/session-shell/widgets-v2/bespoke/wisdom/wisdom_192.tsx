import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Wisdom192Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Truth 5" detail="Let the meaning come to you." />;
}