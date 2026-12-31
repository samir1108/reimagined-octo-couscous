import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Behavior198Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Response 5" detail="Make it easy to start." />;
}