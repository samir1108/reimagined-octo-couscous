import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Behavior102Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Micro Act" detail="Make it easy to start." />;
}