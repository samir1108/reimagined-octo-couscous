import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Arrival115Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Presence" detail="Set the container." />;
}