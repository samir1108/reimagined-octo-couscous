import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Creative172Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Form 4" detail="Make something the mind cannot argue with." />;
}