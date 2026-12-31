import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Creative160Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Draw 4" detail="Make something the mind cannot argue with." />;
}