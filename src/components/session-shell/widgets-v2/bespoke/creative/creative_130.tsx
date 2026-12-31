import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Creative130Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Art 2" detail="Make something the mind cannot argue with." />;
}