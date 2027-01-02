import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Consciousness101Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Witness" detail="Rest as the observer." />;
}