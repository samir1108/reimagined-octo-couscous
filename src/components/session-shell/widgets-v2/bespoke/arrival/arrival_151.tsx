import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Arrival151Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Beginning 3" detail="Set the container." />;
}