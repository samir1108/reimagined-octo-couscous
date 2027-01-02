import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { InquiryPrompt } from "../inquiry/InquiryPrompt";

export function Arrival134Widget(props: WidgetProps) {
  return <InquiryPrompt {...props} title="Rooting 2" detail="Begin where you are." />;
}