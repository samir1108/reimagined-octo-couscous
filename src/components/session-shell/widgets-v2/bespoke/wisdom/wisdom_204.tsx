import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Wisdom204Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Line 6" detail="Let the meaning come to you." />;
}