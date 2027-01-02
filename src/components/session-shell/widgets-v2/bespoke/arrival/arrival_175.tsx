import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Arrival175Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Grounding 4" detail="Set the container." />;
}