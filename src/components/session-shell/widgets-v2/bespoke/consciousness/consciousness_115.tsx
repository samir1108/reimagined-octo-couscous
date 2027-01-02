import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Consciousness115Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="This" detail="Notice the notice." />;
}