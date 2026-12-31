import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Wisdom150Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Path 3" detail="Let the meaning come to you." />;
}