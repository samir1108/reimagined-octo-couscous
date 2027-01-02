import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Meta130Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Style 2" detail="Shape the container." />;
}