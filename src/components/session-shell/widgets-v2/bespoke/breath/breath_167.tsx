import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Breath167Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Breath Ladder 4" detail="Soften and return." />;
}