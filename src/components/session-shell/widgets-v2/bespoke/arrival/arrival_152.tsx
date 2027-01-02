import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Arrival152Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Coming Home 3" detail="Begin where you are." />;
}