import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Arrival157Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Presence 3" detail="Set the container." />;
}