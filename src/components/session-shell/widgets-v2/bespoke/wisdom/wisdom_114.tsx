import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Wisdom114Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Knowledge" detail="Let the meaning come to you." />;
}