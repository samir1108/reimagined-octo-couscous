import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Meta196Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Shell 5" detail="Shape the container." />;
}