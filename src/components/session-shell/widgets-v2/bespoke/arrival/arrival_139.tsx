import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Arrival139Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="First Breath 2" detail="Set the container." />;
}