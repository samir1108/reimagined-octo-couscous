import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Behavior162Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Micro Act 4" detail="Make it easy to start." />;
}