import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Consciousness107Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Noticer" detail="Rest as the observer." />;
}