import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Consciousness125Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Self 2" detail="Rest as the observer." />;
}