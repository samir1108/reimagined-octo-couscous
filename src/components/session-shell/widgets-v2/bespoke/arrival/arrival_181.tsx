import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Arrival181Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="First Breath 4" detail="Set the container." />;
}