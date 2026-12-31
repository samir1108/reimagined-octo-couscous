import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Wisdom108Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Contemplate" detail="Let the meaning come to you." />;
}