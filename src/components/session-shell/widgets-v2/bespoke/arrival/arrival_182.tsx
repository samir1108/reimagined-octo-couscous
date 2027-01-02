import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Arrival182Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Soft Landing 4" detail="Begin where you are." />;
}