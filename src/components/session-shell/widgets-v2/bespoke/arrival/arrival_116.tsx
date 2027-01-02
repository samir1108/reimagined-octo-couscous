import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Arrival116Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Here Now" detail="Begin where you are." />;
}