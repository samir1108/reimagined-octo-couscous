import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Creative154Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Shape 3" detail="Make something the mind cannot argue with." />;
}