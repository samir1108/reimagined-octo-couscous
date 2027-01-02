import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Consciousness185Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Self 5" detail="Rest as the observer." />;
}