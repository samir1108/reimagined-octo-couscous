import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Arrival109Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Beginning" detail="Set the container." />;
}