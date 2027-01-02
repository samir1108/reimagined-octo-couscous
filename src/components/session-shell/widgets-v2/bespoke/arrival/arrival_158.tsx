import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Arrival158Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Here Now 3" detail="Begin where you are." />;
}