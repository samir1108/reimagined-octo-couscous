import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Consciousness140Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Observer 3" detail="Space is already here." />;
}