import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Arrival145Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Landing 3" detail="Set the container." />;
}