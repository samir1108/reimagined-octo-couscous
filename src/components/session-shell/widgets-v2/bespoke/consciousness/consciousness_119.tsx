import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Consciousness119Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Be" detail="Rest as the observer." />;
}