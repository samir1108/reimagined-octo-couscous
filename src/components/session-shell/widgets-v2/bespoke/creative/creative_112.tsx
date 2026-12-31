import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Creative112Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Form" detail="Make something the mind cannot argue with." />;
}