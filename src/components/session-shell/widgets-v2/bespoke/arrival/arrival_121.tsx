import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Arrival121Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Threshold 2" detail="Set the container." />;
}