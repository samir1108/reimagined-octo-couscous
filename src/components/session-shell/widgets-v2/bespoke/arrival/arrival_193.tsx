import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Arrival193Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Beginning 5" detail="Set the container." />;
}