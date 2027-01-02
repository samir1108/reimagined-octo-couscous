import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Arrival200Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Here Now 5" detail="Begin where you are." />;
}