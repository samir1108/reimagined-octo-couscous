import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Wisdom144Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Line 3" detail="Let the meaning come to you." />;
}