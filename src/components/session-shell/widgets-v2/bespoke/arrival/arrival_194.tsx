import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Arrival194Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Coming Home 5" detail="Begin where you are." />;
}