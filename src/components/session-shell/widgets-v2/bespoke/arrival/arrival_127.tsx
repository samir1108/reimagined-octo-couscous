import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Arrival127Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Entry 2" detail="Set the container." />;
}