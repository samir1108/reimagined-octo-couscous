import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Behavior144Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Plan 3" detail="Make it easy to start." />;
}