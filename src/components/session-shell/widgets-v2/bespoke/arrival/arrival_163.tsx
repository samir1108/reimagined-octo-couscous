import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Arrival163Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Threshold 4" detail="Set the container." />;
}